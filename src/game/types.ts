export const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'] as const;
export type Suit = (typeof SUITS)[number];

export const ACE = 1;
export const KING = 13;

export type Rank =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13;

export interface Card {
  suit: Suit;
  rank: Rank;
  faceUp: boolean;
}

export type Foundations = Record<Suit, Card[]>;

export interface GameState {
  stock: Card[];
  waste: Card[];
  tableau: Card[][];
  foundations: Foundations;
  status: 'playing' | 'won';
}
