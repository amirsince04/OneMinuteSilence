
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { MantraResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export async function generateMantra(mood: string): Promise<MantraResponse> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a personalized one-minute silence session for someone feeling "${mood}". 
    The session should include:
    1. A short, powerful mantra (max 15 words) to be spoken.
    2. A suggested background sound frequency (e.g., 432Hz, Binaural Beats).
    3. A closing inspirational sentence.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING, description: "The spoken mantra text." },
          backgroundFrequency: { type: Type.STRING, description: "Description of the sound frequency." },
          closingMessage: { type: Type.STRING, description: "The final message after the session." },
        },
        required: ["text", "backgroundFrequency", "closingMessage"],
      },
    },
  });

  return JSON.parse(response.text || "{}") as MantraResponse;
}

export async function generateTTS(text: string): Promise<string | undefined> {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Speak this mantra calmly and slowly: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
}

// Helper to decode and play audio
export async function playMantraAudio(base64: string): Promise<void> {
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  
  const dataInt16 = new Int16Array(bytes.buffer);
  const numChannels = 1;
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, 24000);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start();
}
