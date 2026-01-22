
import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { Voice } from '../types';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- CONFIGURATION ---
const CHUNK_DURATION_SEC = 15; // Smaller chunks for better sync control without stretching
const CONCURRENT_BATCH_SIZE = 2; 
const REQUEST_TIMEOUT_MS = 300000;

// --- AUDIO CONTEXT MANAGER ---
let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
        sharedAudioCtx = new AudioContextClass({ 
            sampleRate: 44100, // STANDARD CD QUALITY
            latencyHint: 'playback'
        });
    }
    if (sharedAudioCtx.state === 'suspended') {
        sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function promiseWithTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
    let timeoutId: any;
    const timeoutPromise = new Promise<T>((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error("Request Timed Out")), ms);
    });
    return Promise.race([
        promise.then(res => { clearTimeout(timeoutId); return res; }),
        timeoutPromise
    ]);
}

// --- CORE AUDIO LOGIC ---

function resampleBuffer(sourceBuffer: AudioBuffer, targetSampleRate: number): AudioBuffer {
    const ctx = getAudioContext();
    const ratio = sourceBuffer.sampleRate / targetSampleRate;
    const newLength = Math.round(sourceBuffer.length / ratio);
    
    const result = ctx.createBuffer(1, newLength, targetSampleRate);
    const sourceData = sourceBuffer.getChannelData(0);
    const targetData = result.getChannelData(0);

    for (let i = 0; i < newLength; i++) {
        const inputIndex = i * ratio;
        const indexFloor = Math.floor(inputIndex);
        const indexCeil = Math.min(indexFloor + 1, sourceData.length - 1);
        const fraction = inputIndex - indexFloor;
        
        const val1 = sourceData[indexFloor];
        const val2 = sourceData[indexCeil];
        targetData[i] = val1 + (val2 - val1) * fraction;
    }
    return result;
}

/**
 * Decodes Gemini's Raw 24k PCM and resamples to 44.1k naturally.
 * NO PITCH SHIFTING applied here.
 */
function decodeGeminiResponse(base64String: string): AudioBuffer {
    const cleanBase64 = base64String.replace(/\s/g, '');
    const binaryString = atob(cleanBase64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    
    const dataInt16 = new Int16Array(bytes.buffer);
    const float32Data = new Float32Array(dataInt16.length);
    
    // Normalize 16-bit int to float
    for (let i = 0; i < dataInt16.length; i++) {
        float32Data[i] = dataInt16[i] / 32768.0;
    }

    const ctx = getAudioContext();
    const sourceRate = 24000; // Gemini Native
    const targetRate = 44100; // System Native
    const ratio = sourceRate / targetRate;
    const targetLength = Math.floor(float32Data.length / ratio);
    
    const resultBuffer = ctx.createBuffer(1, targetLength, targetRate);
    const resultData = resultBuffer.getChannelData(0);

    // High-quality resampling without speed change
    for (let i = 0; i < targetLength; i++) {
        const inputIndex = i * ratio;
        const indexFloor = Math.floor(inputIndex);
        const indexCeil = Math.min(indexFloor + 1, float32Data.length - 1);
        const fraction = inputIndex - indexFloor;
        
        const val1 = float32Data[indexFloor] || 0;
        const val2 = float32Data[indexCeil] || 0;
        
        resultData[i] = val1 + (val2 - val1) * fraction;
    }
    
    return resultBuffer;
}

function createSilentBuffer(duration: number): AudioBuffer {
    const ctx = getAudioContext();
    const len = Math.floor(duration * ctx.sampleRate);
    return ctx.createBuffer(1, len > 0 ? len : 1, ctx.sampleRate);
}

function bufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = 1; 
  const sampleRate = 44100;
  const format = 1; 
  const bitDepth = 16;
  
  const data = buffer.getChannelData(0);
  const dataLength = data.length * 2;
  const bufferLength = 44 + dataLength;
  
  const arrayBuffer = new ArrayBuffer(bufferLength);
  const view = new DataView(arrayBuffer);

  const writeString = (offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true); 
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); 
  view.setUint16(20, format, true); 
  view.setUint16(22, numChannels, true); 
  view.setUint32(24, sampleRate, true); 
  view.setUint32(28, sampleRate * numChannels * (bitDepth / 8), true); 
  view.setUint16(32, numChannels * (bitDepth / 8), true); 
  view.setUint16(34, bitDepth, true); 
  writeString(36, 'data');
  view.setUint32(40, dataLength, true);

  let offset = 44;
  for (let i = 0; i < data.length; i++) {
    let s = Math.max(-1, Math.min(1, data[i]));
    s = s < 0 ? s * 0x8000 : s * 0x7FFF;
    view.setInt16(offset, s, true);
    offset += 2;
  }

  return new Blob([view], { type: 'audio/wav' });
}

// --- VOICE PREVIEW ---
export async function generateVoicePreview(voice: Voice): Promise<string> {
    try {
        const ctx = getAudioContext();
        if (ctx.state === 'suspended') await ctx.resume();

        let text = "Hello! I am ready to dub your video with my real voice.";
        if (voice.geminiName === 'Fenrir') text = "I am Fenrir. I speak with depth, authority, and power.";
        if (voice.geminiName === 'Puck') text = "Hi! I'm Puck! I'm super energetic and full of life!";
        if (voice.geminiName === 'Kore') text = "I am Kore. My voice is calm, soothing, and professional.";
        if (voice.geminiName === 'Zephyr') text = "I am Zephyr. I tell stories with a soft and gentle touch.";
        if (voice.geminiName === 'Charon') text = "This is Charon. I provide a formal and precise narration.";

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-preview-tts',
            contents: { parts: [{ text: text }] },
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: { 
                        prebuiltVoiceConfig: { 
                            voiceName: voice.geminiName 
                        } 
                    }
                }
            }
        });

        const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!audioData) throw new Error("No audio generated");

        const buffer = decodeGeminiResponse(audioData);
        const blob = bufferToWavBlob(buffer);
        return URL.createObjectURL(blob);

    } catch (error) {
        console.error("Preview Generation Failed:", error);
        throw error;
    }
}

// --- PROCESS CHUNK (NO STRETCHING) ---

async function processChunk(
  chunkBlob: Blob, 
  targetLanguage: string, 
  voice: Voice,
  index: number, 
  retryCount = 0
): Promise<AudioBuffer | null> {
    
    let audioBase64 = "";
    try {
        const reader = new FileReader();
        audioBase64 = await new Promise<string>((resolve, reject) => {
            reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
            reader.onerror = reject;
            reader.readAsDataURL(chunkBlob);
        });
    } catch (e) {
        return null; // Return null to indicate silence/failure
    }

    try {
        // Step 1: Translate (Concise for Timing)
        const transResp = await promiseWithTimeout<GenerateContentResponse>(ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: [
                    {
                        text: `Task: Translate for Dubbing.
                        Target: ${targetLanguage}.
                        Context: Spoken dialogue.
                        
                        RULES:
                        1. Use NATURAL, SPOKEN ${targetLanguage}.
                        2. Keep it CONCISE to match video timing.
                        3. If silence/music, output: [SILENCE]
                        4. Output ONLY the translated text.`
                    },
                    {
                        inlineData: { mimeType: 'audio/wav', data: audioBase64 }
                    }
                ]
            }
        }), REQUEST_TIMEOUT_MS);
        
        let text = transResp.text || "";

        if (!text || text.includes("[SILENCE]") || text.trim().length < 2) {
            return null; // Silence
        }

        // Step 2: Realistic TTS (Natural Speed)
        const ttsResp = await promiseWithTimeout<GenerateContentResponse>(ai.models.generateContent({
            model: 'gemini-2.5-flash-preview-tts',
            contents: { parts: [{ text: text }] },
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: { 
                        prebuiltVoiceConfig: { 
                            voiceName: voice.geminiName 
                        } 
                    }
                }
            }
        }), REQUEST_TIMEOUT_MS);

        const audioData = ttsResp.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!audioData) {
            return null;
        }

        // Return NATURAL buffer (No stretching)
        return decodeGeminiResponse(audioData);

    } catch (error: any) {
        console.warn(`Chunk ${index} failed:`, error);
        if (retryCount < 2) {
             await delay(2000 * (retryCount + 1));
             return processChunk(chunkBlob, targetLanguage, voice, index, retryCount + 1);
        }
        return null;
    }
}

export async function generateDubbing(
  videoFile: File,
  targetLanguageName: string,
  selectedVoice: Voice,
  onProgress: (msg: string) => void
): Promise<Blob> {
  
  try {
    onProgress("Initializing Studio Engine...");
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') await ctx.resume();
    
    // 1. Extract Source Audio
    const arrayBuffer = await videoFile.arrayBuffer();
    const decodedBuffer = await ctx.decodeAudioData(arrayBuffer);
    
    // Normalize source to 44.1k
    const sourceBuffer = resampleBuffer(decodedBuffer, 44100);

    // 2. Split into Chunks
    const chunks: AudioBuffer[] = [];
    const chunkDuration = CHUNK_DURATION_SEC;
    const totalDuration = sourceBuffer.duration;
    let offset = 0;

    // We split purely for processing context
    while (offset < totalDuration) {
        const len = Math.min(chunkDuration, totalDuration - offset);
        const frameCount = Math.floor(len * 44100);
        const chunk = ctx.createBuffer(1, frameCount, 44100);
        
        const originalData = sourceBuffer.getChannelData(0);
        const chunkData = chunk.getChannelData(0);
        
        const startSample = Math.floor(offset * 44100);
        for(let i=0; i<frameCount; i++) {
            if (startSample + i < originalData.length) {
                chunkData[i] = originalData[startSample + i];
            }
        }
        
        chunks.push(chunk);
        offset += len;
    }

    const totalChunks = chunks.length;
    const resultBuffers: (AudioBuffer | null)[] = new Array(totalChunks);

    // 3. Process Batches
    for (let i = 0; i < totalChunks; i += CONCURRENT_BATCH_SIZE) {
        const batchEnd = Math.min(i + CONCURRENT_BATCH_SIZE, totalChunks);
        const promises = [];

        onProgress(`Dubbing Segment ${i + 1}/${totalChunks}...`);

        for (let j = i; j < batchEnd; j++) {
            const blob = bufferToWavBlob(chunks[j]);
            const p = processChunk(
                blob, 
                targetLanguageName, 
                selectedVoice, 
                j
            ).then(buf => {
                resultBuffers[j] = buf;
            });
            promises.push(p);
        }
        await Promise.all(promises);
    }

    // 4. SMART MIXING (Master Canvas)
    // Instead of concating varying lengths, we place them at the exact timestamp of the original video.
    onProgress("Finalizing Master Audio Track...");
    
    const finalBuffer = ctx.createBuffer(1, sourceBuffer.length, 44100);
    const finalData = finalBuffer.getChannelData(0);
    
    for (let i = 0; i < totalChunks; i++) {
        const buffer = resultBuffers[i];
        if (!buffer) continue; // Skip silence

        // Calculate exact start time based on chunk index
        const startSample = Math.floor(i * CHUNK_DURATION_SEC * 44100);
        const chunkData = buffer.getChannelData(0);

        // Mix into master track
        for (let k = 0; k < chunkData.length; k++) {
            const pos = startSample + k;
            if (pos < finalData.length) {
                // We overwrite for clarity (dubbing replaces audio)
                finalData[pos] = chunkData[k];
            }
        }
    }

    return bufferToWavBlob(finalBuffer);

  } catch (error: any) {
    console.error("Dubbing Error:", error);
    throw error;
  }
}
