import { ToolDecorator as Tool, Widget, ExecutionContext, Injectable, z } from '@nitrostack/core';
import { HarmoniService, TrackAnalysis } from './harmoni.service.js';

const AnalyzeTrackSchema = z.object({
    filePath: z.string().describe('Absolute file path to the audio file (MP3/WAV)')
});

const CompareSongsSchema = z.object({
    filePathA: z.string().describe('Absolute file path to the first audio file'),
    filePathB: z.string().describe('Absolute file path to the second audio file')
});

const GenerateSetOrderSchema = z.object({
    filePaths: z.any().describe('List of file paths to all tracks in the set (array of strings, or a comma-separated string)')
});

@Injectable({ deps: [HarmoniService] })
export class HarmoniTools {
    constructor(private readonly harmoniService: HarmoniService) { }

    @Tool({
        name: 'analyze_track',
        description: 'Extract musical features (BPM, duration, metadata) from an audio file using audio signal processing.',
        inputSchema: AnalyzeTrackSchema,
        examples: {
            request: { filePath: 'C:/music/track1.mp3' },
            response: {
                success: true,
                analysis: {
                    file: {
                        filename: 'track1.mp3',
                        title: 'Track 1',
                        artist: 'Unknown Artist',
                        album: 'Unknown Album',
                        year: 'Unknown',
                        duration: 180,
                        bitrate: '320 kbps',
                        sampleRate: 44100
                    },
                    rhythm: {
                        bpm: 120,
                        confidence: 0.9,
                        beatCount: 360,
                        beats: [0.5, 1.0, 1.5, 2.0]
                    }
                }
            }
        }
    })
    @Widget('analyze-track')
    async analyzeTrack(args: z.infer<typeof AnalyzeTrackSchema>, ctx: ExecutionContext) {
        ctx.logger.info(`Analyzing track: ${args.filePath}`);
        try {
            const analysis = await this.harmoniService.analyzeTrack(args.filePath);
            return {
                success: true,
                analysis
            };
        } catch (error: any) {
            ctx.logger.error(`Analysis failed for ${args.filePath}: ${error?.message || error || 'Unknown error'}`);
            return {
                success: false,
                error: error?.message || String(error) || 'Unknown error'
            };
        }
    }

    @Tool({
        name: 'compare_songs',
        description: 'Evaluate transition compatibility (tempo, length, beats) between two songs and get an AI verdict.',
        inputSchema: CompareSongsSchema,
        examples: {
            request: { filePathA: 'C:/music/track1.mp3', filePathB: 'C:/music/track2.mp3' },
            response: {
                success: true,
                songA: { file: { title: 'Track 1' }, rhythm: { bpm: 120 } },
                songB: { file: { title: 'Track 2' }, rhythm: { bpm: 124 } },
                compatibility: { score: 80, bpmDifference: 4, reasons: ['Tempo is reasonably close.'] },
                aiExplanation: 'These tracks match well. A slight pitch up on Track 1 will align tempos smoothly.'
            }
        }
    })
    @Widget('compare-songs')
    async compareSongs(args: z.infer<typeof CompareSongsSchema>, ctx: ExecutionContext) {
        ctx.logger.info(`Comparing track A (${args.filePathA}) and B (${args.filePathB})`);
        try {
            const songA = await this.harmoniService.analyzeTrack(args.filePathA);
            const songB = await this.harmoniService.analyzeTrack(args.filePathB);
            
            const compatibility = this.harmoniService.compareSongs(songA, songB);
            
            const aiExplanation = await this.harmoniService.generateCompatibilityExplanation(
                songA,
                songB,
                compatibility
            );

            // Strip the huge beats array to keep the payload clean and avoid memory/message limit crashes
            if (songA.rhythm) delete (songA.rhythm as any).beats;
            if (songB.rhythm) delete (songB.rhythm as any).beats;

            return {
                success: true,
                songA,
                songB,
                compatibility,
                aiExplanation
            };
        } catch (error: any) {
            ctx.logger.error(`Comparison failed: ${error?.message || error || 'Unknown error'}`);
            return {
                success: false,
                error: error?.message || String(error) || 'Unknown error'
            };
        }
    }

    @Tool({
        name: 'generate_set_order',
        description: 'Generate an optimal DJ playlist from a folder/list of songs, sorted for smoothest transitions, with an AI narrative.',
        inputSchema: GenerateSetOrderSchema
    })
    @Widget('generate-set-order')
    async generateSetOrder(args: z.infer<typeof GenerateSetOrderSchema>, ctx: ExecutionContext) {
        try {
            // Robust parsing in case the client passes a string instead of an array
            let paths: string[] = [];
            const rawPaths: any = args.filePaths;

            if (typeof rawPaths === 'string') {
                const str = rawPaths.trim();
                if (str.startsWith('[') && str.endsWith(']')) {
                    try {
                        paths = JSON.parse(str);
                    } catch {
                        paths = str.split(',').map(p => p.trim());
                    }
                } else {
                    paths = str.split(',').map(p => p.trim());
                }
            } else if (Array.isArray(rawPaths)) {
                paths = rawPaths;
            } else if (rawPaths) {
                paths = [String(rawPaths)];
            }

            ctx.logger.info(`Generating set order for ${paths.length} tracks: ${JSON.stringify(paths)}`);

            if (paths.length < 2) {
                throw new Error('Must specify at least 2 file paths to generate a set order.');
            }

            // 1. Analyze all tracks
            const analyzedTracks: TrackAnalysis[] = [];
            for (const p of paths) {
                const analysis = await this.harmoniService.analyzeTrack(p);
                analyzedTracks.push(analysis);
            }

            // 2. Nearest neighbor greedy sort starting from the first track
            const playlist: TrackAnalysis[] = [];
            const remaining = [...analyzedTracks];
            
            // Start with the first one
            playlist.push(remaining.shift()!);

            const transitions: any[] = [];

            while (remaining.length > 0) {
                const current = playlist[playlist.length - 1];
                let bestIdx = 0;
                let bestComp = this.harmoniService.compareSongs(current, remaining[0]);

                for (let i = 1; i < remaining.length; i++) {
                    const comp = this.harmoniService.compareSongs(current, remaining[i]);
                    if (comp.score > bestComp.score) {
                        bestComp = comp;
                        bestIdx = i;
                    }
                }

                transitions.push(bestComp);
                playlist.push(remaining.splice(bestIdx, 1)[0]);
            }

            // 3. Generate AI Set Narrative
            const setNarrative = await this.harmoniService.generateSetNarrative(playlist, transitions);

            return {
                success: true,
                playlist: playlist.map(t => ({
                    title: t.file.title,
                    artist: t.file.artist,
                    bpm: t.rhythm.bpm,
                    duration: t.file.duration,
                    filePath: t.file.filename
                })),
                transitions: transitions.map(t => ({
                    score: t.score,
                    bpmDifference: t.bpmDifference,
                    reasons: t.reasons
                })),
                setNarrative
            };

        } catch (error: any) {
            ctx.logger.error(`Set order generation failed: ${error?.message || error || 'Unknown error'}`);
            return {
                success: false,
                error: error?.message || String(error) || 'Unknown error'
            };
        }
    }
}
