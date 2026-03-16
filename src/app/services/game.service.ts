import { Injectable, signal, computed } from '@angular/core';
import { Club, GameScreen, GameResult } from '../models/club.model';
import { CLUBS } from '../data/clubs';

export interface PositionedClub {
  club: Club;
  tx: number;
  ty: number;
  rot: number;
  zIndex: number;
}

@Injectable({ providedIn: 'root' })
export class GameService {

  readonly screen = signal<GameScreen>('home');

  private readonly _roundOrder = signal<Club[]>([]);
  private readonly _currentRoundIndex = signal<number>(0);
  private readonly _visibleClubs = signal<PositionedClub[]>([]);
  private readonly _errorCount = signal<number>(0);
  private readonly _inputState = signal<'idle' | 'wrong' | 'correct'>('idle');
  private readonly _gameResult = signal<GameResult | null>(null);
  private readonly _startTimeMs = signal<number>(0);
  private readonly _elapsedMs = signal<number>(0);
  private _timerHandle: ReturnType<typeof setInterval> | null = null;

  readonly missingClub = computed<Club | null>(() => {
    const order = this._roundOrder();
    const idx = this._currentRoundIndex();
    return order[idx] ?? null;
  });

  readonly visibleClubs = computed<PositionedClub[]>(() => this._visibleClubs());

  readonly roundLabel = computed(() => {
    const idx = this._currentRoundIndex();
    return `Ronda ${idx + 1} / 5`;
  });

  readonly elapsedFormatted = computed(() => {
    const ms = this._elapsedMs();
    const totalSec = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSec / 60).toString().padStart(2, '0');
    const seconds = (totalSec % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  });

  readonly errorCount = computed(() => this._errorCount());
  readonly inputState = computed(() => this._inputState());
  readonly gameResult = computed(() => this._gameResult());

  startGame(): void {
    const shuffled = [...CLUBS].sort(() => Math.random() - 0.5);
    this._roundOrder.set(shuffled);
    this._currentRoundIndex.set(0);
    this._errorCount.set(0);
    this._inputState.set('idle');
    this._gameResult.set(null);
    this._startTimeMs.set(Date.now());
    this._elapsedMs.set(0);
    this._setVisibleForRound(0, shuffled);
    this._startTimer();
    this.screen.set('game');
  }

  submitAnswer(rawInput: string): void {
    const missing = this.missingClub();
    if (!missing || this._inputState() === 'correct') return;

    const normalized = this._normalize(rawInput);
    if (normalized.length < 3) return;

    if (this._checkAnswer(normalized, missing)) {
      this._inputState.set('correct');
      setTimeout(() => this._advanceRound(), 700);
    } else {
      this._errorCount.update(n => n + 1);
      this._inputState.set('wrong');
      setTimeout(() => this._inputState.set('idle'), 700);
    }
  }

  resetToHome(): void {
    this._stopTimer();
    this.screen.set('home');
  }

  private _advanceRound(): void {
    const nextIndex = this._currentRoundIndex() + 1;
    if (nextIndex >= 5) {
      this._endGame();
    } else {
      this._setVisibleForRound(nextIndex, this._roundOrder());
      this._currentRoundIndex.set(nextIndex);
      this._inputState.set('idle');
    }
  }

  private _setVisibleForRound(index: number, order: Club[]): void {
    const missing = order[index];
    const jitter = index > 0;
    const visible = CLUBS.filter(c => c.id !== missing.id)
      .sort(() => Math.random() - 0.5)
      .map(club => ({
        club,
        tx:     jitter ? this._r(-16, 16) : 0,
        ty:     jitter ? this._r(-18, 18) : 0,
        rot:    jitter ? this._r(-9, 9)   : 0,
        zIndex: jitter ? Math.floor(Math.random() * 15) + 1 : 1,
      }));
    this._visibleClubs.set(visible);
  }

  private _r(min: number, max: number): number {
    return Math.random() * (max - min) + min;
  }

  private _endGame(): void {
    this._stopTimer();
    this._gameResult.set({
      totalTimeMs: this._elapsedMs(),
      errorCount: this._errorCount()
    });
    this.screen.set('results');
  }

  private _startTimer(): void {
    this._stopTimer();
    const start = Date.now();
    this._startTimeMs.set(start);
    this._timerHandle = setInterval(() => {
      this._elapsedMs.set(Date.now() - start);
    }, 100);
  }

  private _stopTimer(): void {
    if (this._timerHandle !== null) {
      clearInterval(this._timerHandle);
      this._timerHandle = null;
    }
  }

  private _normalize(text: string): string {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, '')
      .trim()
      .replace(/\s+/g, ' ');
  }

  private _checkAnswer(normalized: string, club: Club): boolean {
    const candidates = [
      club.name,
      club.shortName,
      ...club.aliases
    ].map(s => this._normalize(s));

    return candidates.some(candidate =>
      candidate === normalized ||
      candidate.includes(normalized) ||
      normalized.includes(candidate)
    );
  }
}
