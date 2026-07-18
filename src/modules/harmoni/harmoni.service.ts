import { Injectable } from '@nitrostack/core';
import { GoogleGenAI } from '@google/genai';
import { parseFile } from 'music-metadata';
import audioDecode from 'audio-decode';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const esPkg = require('essentia.js');
const essentia = new esPkg.Essentia(esPkg.EssentiaWASM);

export interface TrackAnalysis {
    file: {
        filename: string;
        title: string;
        artist: string;
        album: string;
        year: string | number;
        duration: number;
        bitrate: string;
        sampleRate: number;
    };
    rhythm: {
        bpm: number;
        confidence: number;
        beatCount: number;
        beats: number[];
    };
}

@Injectable()
export class HarmoniService {
    private ai: GoogleGenAI | null = null;
    private analysisCache = new Map<string, TrackAnalysis>();

    constructor() {
        const apiKey = process.env.GEMINI_API_KEY;
        if (apiKey) {
            this.ai = new GoogleGenAI({ apiKey });
        } else {
            console.warn('⚠️ Warning: GEMINI_API_KEY is missing from environment.');
        }
    }

    private vectorToArray(vector: any): number[] {
        const result: number[] = [];
        for (let i = 0; i < vector.size(); i++) {
            result.push(vector.get(i));
        }
        return result;
    }

    private withTimeout<T>(promise: Promise<T>, timeoutMs: number, errorMessage: string): Promise<T> {
        return Promise.race([
            promise,
            new Promise<T>((_, reject) => setTimeout(() => reject(new Error(errorMessage)), timeoutMs))
        ]);
    }

    private async downloadToTemp(url: string): Promise<string> {
        console.log(`[INFO] Downloading audio from URL: ${url}`);
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to download audio from URL: ${response.status} ${response.statusText}`);
        }
        const buffer = Buffer.from(await response.arrayBuffer());
        // Detect extension from URL or default to .mp3
        const ext = url.split('?')[0].match(/\.(mp3|wav|flac|ogg|aac|m4a)$/i)?.[1] ?? 'mp3';
        const tmpPath = path.join(os.tmpdir(), `harmoni_${Date.now()}.${ext}`);
        fs.writeFileSync(tmpPath, buffer);
        console.log(`[INFO] Downloaded to temp file: ${tmpPath}`);
        return tmpPath;
    }

    async analyzeTrack(inputPath: string): Promise<TrackAnalysis> {
        const isUrl = inputPath.startsWith('http://') || inputPath.startsWith('https://');
        let filePath = inputPath;
        let tempFile: string | null = null;

        if (isUrl) {
            tempFile = await this.downloadToTemp(inputPath);
            filePath = tempFile;
        }

        const absolutePath = path.resolve(filePath);
        if (this.analysisCache.has(isUrl ? inputPath : absolutePath)) {
            if (tempFile) fs.unlinkSync(tempFile);
            return this.analysisCache.get(isUrl ? inputPath : absolutePath)!;
        }

        if (!fs.existsSync(filePath)) {
            throw new Error(`File not found: ${filePath}`);
        }

        // Read metadata
        const metadata = await parseFile(filePath);

        // Read audio file
        const buffer = fs.readFileSync(filePath);

        // Decode audio
        const audio = await audioDecode(buffer);

        // First channel
        const samples = audio.channelData[0];
        const sampleRate = audio.sampleRate || 44100;

        // Duration (always full duration)
        const duration = samples.length / sampleRate;

        // Optimize Essentia processing by slicing a 60-second segment if track is long
        let finalSamples = samples;
        let startSec = 0;
        const maxAnalysisDuration = 60; // 60 seconds of audio is plenty for BPM detection

        if (duration > maxAnalysisDuration) {
            // Start analyzing at 30 seconds or from the middle, whichever is smaller
            startSec = Math.min(30, (duration - maxAnalysisDuration) / 2);
            const startSample = Math.floor(startSec * sampleRate);
            const endSample = Math.floor((startSec + maxAnalysisDuration) * sampleRate);
            
            finalSamples = samples.subarray(startSample, endSample);
        }

        // Essentia analysis
        const vector = essentia.arrayToVector(finalSamples);
        const rhythm = essentia.RhythmExtractor2013(vector);
        let beats = this.vectorToArray(rhythm.ticks);

        // Shift beats array to align with full track timeline if we sliced the input
        if (startSec > 0) {
            beats = beats.map(tick => tick + startSec);
        }

        // Free vector memory (prevent leaks in WASM)
        if (vector && typeof vector.delete === 'function') {
            vector.delete();
        }

        const result: TrackAnalysis = {
            file: {
                filename: path.basename(filePath),
                title: metadata.common.title || path.basename(filePath),
                artist: metadata.common.artist || 'Unknown Artist',
                album: metadata.common.album || 'Unknown Album',
                year: metadata.common.year ?? 'Unknown',
                duration,
                bitrate: metadata.format.bitrate
                    ? `${Math.round(metadata.format.bitrate / 1000)} kbps`
                    : 'Unknown',
                sampleRate: audio.sampleRate
            },
            rhythm: {
                bpm: rhythm.bpm,
                confidence: rhythm.confidence,
                beatCount: beats.length,
                beats
            }
        };

        const cacheKey = isUrl ? inputPath : absolutePath;
        this.analysisCache.set(cacheKey, result);

        // Clean up temp file after analysis
        if (tempFile && fs.existsSync(tempFile)) {
            fs.unlinkSync(tempFile);
            console.log(`[INFO] Cleaned up temp file: ${tempFile}`);
        }

        return result;
    }

    compareSongs(songA: TrackAnalysis, songB: TrackAnalysis) {
        const bpmDiff = Math.abs(songA.rhythm.bpm - songB.rhythm.bpm);
        const durationDiff = Math.abs(songA.file.duration - songB.file.duration);
        const beatDiff = Math.abs(songA.rhythm.beatCount - songB.rhythm.beatCount);

        let score = 100;
        // BPM is most important
        score -= Math.min(bpmDiff * 5, 50);
        // Duration has smaller impact
        score -= Math.min(durationDiff / 10, 20);
        // Beat count has smallest impact
        score -= Math.min(beatDiff / 25, 15);
        score = Math.max(0, Math.round(score));

        const reasons: string[] = [];
        if (bpmDiff < 2) {
            reasons.push("Very similar BPM.");
        } else if (bpmDiff < 5) {
            reasons.push("Tempo is reasonably close.");
        } else {
            reasons.push("Tempo difference is high.");
        }

        if (durationDiff < 20) {
            reasons.push("Track durations are similar.");
        }
        if (beatDiff < 20) {
            reasons.push("Beat structures are similar.");
        }

        return {
            score,
            bpmDifference: bpmDiff,
            durationDifference: durationDiff,
            beatDifference: beatDiff,
            reasons
        };
    }

    async generateCompatibilityExplanation(songA: TrackAnalysis, songB: TrackAnalysis, compatibility: any): Promise<string> {
        if (!this.ai) {
            return "Unable to generate AI explanation: GEMINI_API_KEY is not configured.";
        }

        const prompt = `
You are an expert DJ, music producer, and mashup specialist.

Analyze these two songs and determine whether they are suitable for a transition or mashup.

Song A
Title: ${songA.file.title}
Artist: ${songA.file.artist}
Duration: ${songA.file.duration.toFixed(2)} sec
BPM: ${songA.rhythm.bpm.toFixed(2)}

Song B
Title: ${songB.file.title}
Artist: ${songB.file.artist}
Duration: ${songB.file.duration.toFixed(2)} sec
BPM: ${songB.rhythm.bpm.toFixed(2)}

Compatibility Score: ${compatibility.score}%

BPM Difference: ${compatibility.bpmDifference.toFixed(2)}
Duration Difference: ${compatibility.durationDifference.toFixed(2)} sec
Beat Difference: ${compatibility.beatDifference}

Provide:
- Overall Compatibility
- Explanation
- Transition Suggestions
- Mashup Potential
- Final Verdict

Return plain text only.
Do not use Markdown or bullet symbols.
Keep the response under 200 words.
`;

        try {
            const apiCall = this.ai.models.generateContent({
                model: "gemini-flash-latest",
                contents: prompt
            });

            // Enforce a strict 6-second timeout so the MCP server doesn't hit client timeout
            const response = await this.withTimeout(
                apiCall,
                6000,
                "Gemini API request timed out (network connection issue or slow response)"
            );
            return response.text ?? "No response generated.";
        } catch (e: any) {
            return `Unable to generate AI explanation due to error: ${e.message}`;
        }
    }

    async generateSetNarrative(playlist: TrackAnalysis[], transitions: any[]): Promise<string> {
        if (!this.ai) {
            return "Unable to generate AI set narrative: GEMINI_API_KEY is not configured.";
        }

        const prompt = `
You are a professional DJ planning a set. 
Here is the proposed set order:
${playlist.map((track, i) => `${i + 1}. ${track.file.title} by ${track.file.artist} (BPM: ${track.rhythm.bpm.toFixed(1)})`).join('\n')}

We analyzed the compatibility between consecutive songs:
${transitions.map((t, i) => `Transition ${i + 1} (${playlist[i].file.title} -> ${playlist[i+1].file.title}): Score ${t.score}%, BPM Diff ${t.bpmDifference.toFixed(1)}`).join('\n')}

Provide a professional, engaging plain text narrative walkthrough of this DJ set.
- Explain the flow of energy.
- Explain why these transitions work well or how the DJ should handle any tricky tempo differences.
- Keep the response under 200 words.
- Do not use markdown or bullet points.
`;

        try {
            const apiCall = this.ai.models.generateContent({
                model: "gemini-flash-latest",
                contents: prompt
            });

            // Enforce a strict 6-second timeout so the MCP server doesn't hit client timeout
            const response = await this.withTimeout(
                apiCall,
                6000,
                "Gemini API request timed out (network connection issue or slow response)"
            );
            return response.text ?? "No narrative generated.";
        } catch (e: any) {
            return `Unable to generate AI narrative due to error: ${e.message}`;
        }
    }
}
