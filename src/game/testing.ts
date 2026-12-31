import type { Card, GameState, Rank, Suit } from './types';

export function card(suit: Suit, rank: Rank, faceUp = true): Card {
  return { suit, rank, faceUp };
}

export function stateWith(overrides: Partial<GameState>): GameState {
  return {
    stock: [],
    waste: [],
    tableau: [[], [], [], [], [], [], []],
    foundations: { spades: [], hearts: [], diamonds: [], clubs: [] },
    status: 'playing',
    ...overrides,
  };
}
