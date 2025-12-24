
export enum AppState {
  WELCOME = 'WELCOME',
  MOOD_SELECTION = 'MOOD_SELECTION',
  PREPARING = 'PREPARING',
  SESSION = 'SESSION',
  SUMMARY = 'SUMMARY',
  TRACKER = 'TRACKER'
}

export type Mood = {
  id: string;
  label: string;
  icon: string;
  color: string;
};

export interface SessionData {
  timestamp: number;
  moodId: string;
  energyLevel: number; // 0 to 100
  mantra: string;
}

export interface MantraResponse {
  text: string;
  backgroundFrequency: string;
  closingMessage: string;
}
