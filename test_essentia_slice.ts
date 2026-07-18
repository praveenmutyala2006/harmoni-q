import fs from 'fs';
import audioDecode from 'audio-decode';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const esPkg = require('essentia.js');
const essentia = new esPkg.Essentia(esPkg.EssentiaWASM);

async function test() {
    const filePath = "C:/Users/LENOVO/OneDrive/Documents/NitroStackHackathonTesting/songs/test.mp3";
    const fileBuffer = fs.readFileSync(filePath);
    const audio = await audioDecode(fileBuffer);
    const audioData = audio.channelData[0];
    const sampleRate = audio.sampleRate || 44100;
    
    console.log("Total samples:", audioData.length);
    console.log("Original duration:", audioData.length / sampleRate, "seconds");

    // Test 1: Full Essentia processing
    console.time("Full Essentia Process");
    const signalVectorFull = essentia.arrayToVector(audioData);
    const rhythmFull = essentia.RhythmExtractor2013(signalVectorFull);
    const beatsFull = rhythmFull.ticks;
    signalVectorFull.delete();
    console.log("Full BPM:", rhythmFull.bpm, "Beats count:", beatsFull.size());
    console.timeEnd("Full Essentia Process");

    // Test 2: Sliced Essentia processing (60 seconds snippet from the middle, e.g. starting at 30 seconds)
    console.time("Sliced Essentia Process");
    const startSec = 30;
    const durationSec = 60;
    const startSample = Math.floor(startSec * sampleRate);
    const endSample = Math.floor((startSec + durationSec) * sampleRate);
    
    // Slice Float32Array
    const slicedAudioData = audioData.subarray(
        Math.min(audioData.length, startSample),
        Math.min(audioData.length, endSample)
    );
    console.log("Sliced samples:", slicedAudioData.length);
    
    const signalVectorSliced = essentia.arrayToVector(slicedAudioData);
    const rhythmSliced = essentia.RhythmExtractor2013(signalVectorSliced);
    const beatsSliced = rhythmSliced.ticks;
    signalVectorSliced.delete();
    console.log("Sliced BPM:", rhythmSliced.bpm, "Beats count:", beatsSliced.size());
    console.timeEnd("Sliced Essentia Process");
}

test().catch(console.error);
