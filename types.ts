
export enum VoiceCategory {
  EDUCATIONAL = 'EDUCATIONAL',
  ADVERTISING = 'ADVERTISING'
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE'
}

export interface VoiceProfile {
  id: string;
  name: string;
  category: VoiceCategory;
  description: string;
  instruction: string;
}

export interface TtsSettings {
  text: string;
  profile: VoiceProfile;
  gender: Gender;
  speed: number;      // 0.5 (Slow) to 2.0 (Fast)
  pitch: number;      // -5 (Low) to 5 (High)
  intonation: number; // 0 (Flat) to 10 (Expressive)
}

export interface AudioGenerationResult {
  audioBuffer: AudioBuffer | null;
  duration: number;
  blobUrl: string | null;
}
