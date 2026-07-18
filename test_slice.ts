import fs from 'fs';
import audioDecode from 'audio-decode';

async function test() {
    const filePath = "C:/Users/LENOVO/OneDrive/Documents/NitroStackHackathonTesting/songs/test.mp3";
    
    console.time("Full File Read & Decode");
    const fullBuffer = fs.readFileSync(filePath);
    console.log("Full buffer size:", fullBuffer.length);
    try {
        const audioFull = await audioDecode(fullBuffer);
        console.log("Full audio duration:", audioFull.duration);
    } catch (e: any) {
        console.error("Full decode failed:", e.message);
    }
    console.timeEnd("Full File Read & Decode");

    console.time("Sliced File Read & Decode");
    // Let's slice the first 1.5 MB
    const sliceSize = 1024 * 1024 * 1.5; // 1.5 MB
    const slicedBuffer = fullBuffer.subarray(0, Math.min(fullBuffer.length, sliceSize));
    console.log("Sliced buffer size:", slicedBuffer.length);
    try {
        const audioSliced = await audioDecode(slicedBuffer);
        console.log("Sliced audio duration:", audioSliced.duration);
    } catch (e: any) {
        console.error("Sliced decode failed:", e.message);
    }
    console.timeEnd("Sliced File Read & Decode");
}

test().catch(console.error);
