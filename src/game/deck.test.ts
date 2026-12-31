import { describe, expect, it } from 'vitest';
import { createDeck, createRng, shuffleDeck } from './deck';
import { SUITS, type Card } from './types';

function bySuitAndRank(a: Card, b: Card): number {
  return a.suit.localeCompare(b.suit) || a.rank - b.rank;
}

describe('createDeck', () => {
  it('contains 52 unique cards, all face down', () => {
    const deck = createDeck();
    expect(deck).toHaveLength(52);
    const keys = new Set(deck.map((card) => `${card.suit}-${card.rank}`));
    expect(keys.size).toBe(52);
    expect(deck.every((card) => !card.faceUp)).toBe(true);
  });

  it('contains 13 ranks for every suit', () => {
    const deck = createDeck();
    for (const suit of SUITS) {
      expect(deck.filter((card) => card.suit === suit)).toHaveLength(13);
    }
  });
});

describe('shuffleDeck', () => {
  it('is deterministic for the same seed', () => {
    const deck = createDeck();
    const first = shuffleDeck(deck, createRng(42));
    const second = shuffleDeck(deck, createRng(42));
    expect(first).toEqual(second);
  });

  it('changes the order but keeps all 52 cards', () => {
    const deck = createDeck();
    const shuffled = shuffleDeck(deck, createRng(42));
    expect(shuffled).not.toEqual(deck);
    expect([...shuffled].sort(bySuitAndRank)).toEqual([...deck].sort(bySuitAndRank));
  });

  it('does not mutate the input deck', () => {
    const deck = createDeck();
    const original = [...deck];
    shuffleDeck(deck, createRng(7));
    expect(deck).toEqual(original);
  });
});
