export interface Club {
  id: number;
  name: string;
  shortName: string;
  aliases: string[];
  logoUrl: string;
}

export type GameScreen = 'home' | 'game' | 'results';

export interface GameResult {
  totalTimeMs: number;
  errorCount: number;
}
