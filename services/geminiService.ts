
import { GoogleGenAI, Modality } from "@google/genai";
import { TtsSettings } from "../types";

// Helper to base64 decode
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Helper to decode raw PCM data from Gemini to AudioBuffer
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// Convert AudioBuffer to WAV Blob for downloading
function audioBufferToWav(buffer: AudioBuffer): Blob {
  const numOfChan = buffer.numberOfChannels;
  const length = buffer.length * numOfChan * 2 + 44;
  const bufferArray = new ArrayBuffer(length);
  const view = new DataView(bufferArray);
  const channels = [];
  let sample;
  let offset = 0;
  let pos = 0;

  // write WAVE header
  setUint32(0x46464952); // "RIFF"
  setUint32(length - 8); // file length - 8
  setUint32(0x45564157); // "WAVE"

  setUint32(0x20746d66); // "fmt " chunk
  setUint32(16); // length = 16
  setUint16(1); // PCM (uncompressed)
  setUint16(numOfChan);
  setUint32(buffer.sampleRate);
  setUint32(buffer.sampleRate * 2 * numOfChan); // avg. bytes/sec
  setUint16(numOfChan * 2); // block-align
  setUint16(16); // 16-bit (hardcoded in this example)

  setUint32(0x61746164); // "data" - chunk
  setUint32(length - pos - 4); // chunk length

  for (let i = 0; i < buffer.numberOfChannels; i++)
    channels.push(buffer.getChannelData(i));

  while (pos < buffer.length) {
    for (let i = 0; i < numOfChan; i++) {
      // interleave channels
      sample = Math.max(-1, Math.min(1, channels[i][pos])); // clamp
      sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767) | 0; // scale to 16-bit signed int
      view.setInt16(44 + offset, sample, true);
      offset += 2;
    }
    pos++;
  }

  return new Blob([bufferArray], { type: "audio/wav" });

  function setUint16(data: number) {
    view.setUint16(pos, data, true);
    pos += 2;
  }

  function setUint32(data: number) {
    view.setUint32(pos, data, true);
    pos += 4;
  }
}

// Helper to generate instructions based on sliders
function getProsodyInstructions(speed: number, pitch: number, intonation: number): string {
  const instructions: string[] = [];

  // Speed (0.5 to 2.0)
  if (speed <= 0.7) instructions.push("Speak at a very slow, deliberate pace.");
  else if (speed < 0.9) instructions.push("Speak slightly slower than normal.");
  else if (speed > 1.3) instructions.push("Speak at a fast, energetic pace.");
  else if (speed > 1.7) instructions.push("Speak very quickly.");
  
  // Pitch (-5 to 5)
  if (pitch <= -3) instructions.push("Use a deep, resonant, low-pitched voice.");
  else if (pitch < 0) instructions.push("Use a slightly deeper tone.");
  else if (pitch >= 3) instructions.push("Use a higher, lighter pitch.");
  else if (pitch > 0) instructions.push("Use a slightly higher tone.");

  // Intonation (0 to 10)
  if (intonation <= 2) instructions.push("Keep the delivery flat, monotone, and neutral.");
  else if (intonation >= 8) instructions.push("Use highly expressive, dynamic intonation with varied inflection.");
  else if (intonation >= 5) instructions.push("Use natural, engaging intonation.");

  return instructions.join(" ");
}

export const generateSpeech = async (
  settings: TtsSettings
): Promise<{ buffer: AudioBuffer; blobUrl: string }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Use the explicitly selected voice name
  const voiceName = settings.voiceName;

  // Constructing instructions
  let instruction = "Style instructions: Act as a world-class British voice actor. ";
  instruction += settings.profile.instruction + " ";
  instruction += getProsodyInstructions(settings.speed, settings.pitch, settings.intonation);

  if (settings.pronunciationGuide && settings.pronunciationGuide.trim().length > 0) {
    instruction += `\n\nPronunciation Guide (Use these specific pronunciations for the following words):\n${settings.pronunciationGuide}`;
  }

  // Combine instruction and text into the prompt
  // NOTE: systemInstruction is not used in config to avoid 500 errors on the TTS endpoint.
  const prompt = `${instruction}\n\nPlease read the following text:\n${settings.text}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      throw new Error("No audio data received from Gemini.");
    }

    // Decode Audio
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
      sampleRate: 24000, 
    });

    const audioBuffer = await decodeAudioData(
      decode(base64Audio),
      audioContext,
      24000,
      1
    );

    const wavBlob = audioBufferToWav(audioBuffer);
    const blobUrl = URL.createObjectURL(wavBlob);

    return { buffer: audioBuffer, blobUrl };
  } catch (error) {
    console.error("Error generating speech:", error);
    throw error;
  }
};
