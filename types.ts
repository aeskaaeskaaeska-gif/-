
export interface Word {
  english: string;
  korean: string;
}

export enum GameState {
  LOADING,
  PLAYING,
  CORRECT,
  INCORRECT,
  FINISHED,
}

export interface ShuffledLetter {
  char: string;
  id: number;
  isUsed: boolean;
}

export interface AnswerLetter {
  char: string;
  sourceId: number;
}
