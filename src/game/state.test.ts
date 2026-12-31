import { describe, expect, it } from 'vitest';
import { createDeck, createRng, shuffleDeck } from './deck';
import {
  canMoveOntoTableau,
  canMoveToFoundation,
  drawFromStock,
  initialState,
  isWon,
  moveTableauToFoundation,
  moveTableauToTableau,
  moveWasteToFoundation,
  moveWasteToTableau,
  recycleWaste,
} from './state';
import { card, stateWith } from './testing';
import type { Rank, Suit } from './types';

function fullFoundation(suit: Suit) {
  return Array.from({ length: 13 }, (_, index) => card(suit, (index + 1) as Rank));
}

describe('initialState', () => {
  it('deals 7 tableau columns with only the top card face up', () => {
    const deck = shuffleDeck(createDeck(), createRng(123));
    const state = initialState(deck);
    expect(state.tableau).toHaveLength(7);
    state.tableau.forEach((column, index) => {
      expect(column).toHaveLength(index + 1);
      column.forEach((playingCard, cardIndex) => {
        expect(playingCard.faceUp).toBe(cardIndex === column.length - 1);
      });
    });
  });

  it('leaves 24 cards in the stock and all cards in play', () => {
    const deck = shuffleDeck(createDeck(), createRng(123));
    const state = initialState(deck);
    expect(state.stock).toHaveLength(24);
    expect(state.waste).toHaveLength(0);
    const total =
      state.stock.length +
      state.waste.length +
      state.tableau.flat().length +
      Object.values(state.foundations).flat().length;
    expect(total).toBe(52);
  });
});

describe('drawFromStock', () => {
  it('moves the top stock card face up to the waste', () => {
    const state = stateWith({
      stock: [card('spades', 5, false), card('hearts', 9, false)],
    });
    const drawn = drawFromStock(state);
    expect(drawn.stock).toHaveLength(1);
    expect(drawn.waste).toEqual([card('hearts', 9, true)]);
    expect(state.stock).toHaveLength(2);
  });

  it('is a no-op when the stock is empty', () => {
    const state = stateWith({});
    expect(drawFromStock(state)).toBe(state);
  });
});

describe('recycleWaste', () => {
  it('turns the waste back into stock so the first drawn card returns first', () => {
    let state = stateWith({
      stock: [card('spades', 2, false), card('spades', 3, false), card('spades', 4, false)],
    });
    state = drawFromStock(state);
    state = drawFromStock(state);
    state = drawFromStock(state);
    expect(state.stock).toHaveLength(0);

    const recycled = recycleWaste(state);
    expect(recycled.waste).toHaveLength(0);
    expect(recycled.stock).toHaveLength(3);
    expect(recycled.stock.every((playingCard) => !playingCard.faceUp)).toBe(true);

    const redrawn = drawFromStock(recycled);
    expect(redrawn.waste[0]).toEqual(card('spades', 4, true));
  });

  it('is a no-op while stock cards remain', () => {
    const state = stateWith({
      stock: [card('spades', 2, false)],
      waste: [card('hearts', 3)],
    });
    expect(recycleWaste(state)).toBe(state);
  });
});

describe('canMoveOntoTableau', () => {
  it('allows descending cards of alternating color', () => {
    expect(canMoveOntoTableau(card('hearts', 6), [card('spades', 7)])).toBe(true);
    expect(canMoveOntoTableau(card('diamonds', 6), [card('clubs', 7)])).toBe(true);
  });

  it('rejects same color or wrong rank', () => {
    expect(canMoveOntoTableau(card('hearts', 6), [card('diamonds', 7)])).toBe(false);
    expect(canMoveOntoTableau(card('hearts', 6), [card('spades', 8)])).toBe(false);
  });

  it('allows only a King on an empty column', () => {
    expect(canMoveOntoTableau(card('spades', 13), [])).toBe(true);
    expect(canMoveOntoTableau(card('spades', 12), [])).toBe(false);
  });

  it('rejects face down cards', () => {
    expect(
      canMoveOntoTableau(card('hearts', 6), [card('spades', 7, false)]),
    ).toBe(false);
    expect(
      canMoveOntoTableau(card('hearts', 6, false), [card('spades', 7)]),
    ).toBe(false);
  });
});

describe('canMoveToFoundation', () => {
  it('starts with an Ace and builds ascending on the same suit', () => {
    expect(canMoveToFoundation(card('hearts', 1), [])).toBe(true);
    expect(canMoveToFoundation(card('hearts', 2), [card('hearts', 1)])).toBe(true);
  });

  it('rejects other ranks and suits', () => {
    expect(canMoveToFoundation(card('hearts', 2), [])).toBe(false);
    expect(canMoveToFoundation(card('spades', 2), [card('hearts', 1)])).toBe(false);
    expect(canMoveToFoundation(card('hearts', 3), [card('hearts', 1)])).toBe(false);
  });
});

describe('moveTableauToTableau', () => {
  it('moves a card onto another column', () => {
    const state = stateWith({
      tableau: [[card('spades', 7)], [card('hearts', 6)], [], [], [], [], []],
    });
    const moved = moveTableauToTableau(state, 1, 0, 0);
    expect(moved.tableau[0].map((c) => c.rank)).toEqual([7, 6]);
    expect(moved.tableau[1]).toHaveLength(0);
    expect(state.tableau[0]).toHaveLength(1);
  });

  it('moves a face up sequence and flips the newly exposed card', () => {
    const state = stateWith({
      tableau: [
        [card('clubs', 2, false), card('diamonds', 8), card('spades', 7)],
        [card('clubs', 9)],
        [],
        [],
        [],
        [],
        [],
      ],
    });
    const moved = moveTableauToTableau(state, 0, 1, 1);
    expect(moved.tableau[1].map((c) => `${c.suit}-${c.rank}`)).toEqual([
      'clubs-9',
      'diamonds-8',
      'spades-7',
    ]);
    expect(moved.tableau[0]).toHaveLength(1);
    expect(moved.tableau[0][0].faceUp).toBe(true);
  });

  it('rejects invalid moves and returns the same state', () => {
    const state = stateWith({
      tableau: [
        [card('clubs', 2, false), card('diamonds', 8), card('spades', 7)],
        [card('clubs', 9)],
        [],
        [],
        [],
        [],
        [],
      ],
    });
    expect(moveTableauToTableau(state, 0, 1, 2)).toBe(state);
    expect(moveTableauToTableau(state, 0, 0, 1)).toBe(state);
    expect(moveTableauToTableau(state, 0, 1, 0)).toBe(state);
    expect(moveTableauToTableau(state, 0, 1, 1)).not.toBe(state);
  });
});

describe('moveTableauToFoundation', () => {
  it('builds a foundation from Ace upwards', () => {
    const state = stateWith({
      tableau: [[card('hearts', 1)], [card('hearts', 2)], [], [], [], [], []],
    });
    const aceMoved = moveTableauToFoundation(state, 0);
    expect(aceMoved.foundations.hearts).toEqual([card('hearts', 1)]);
    expect(aceMoved.tableau[0]).toHaveLength(0);

    const twoMoved = moveTableauToFoundation(aceMoved, 1);
    expect(twoMoved.foundations.hearts.map((c) => c.rank)).toEqual([1, 2]);
  });

  it('rejects a card before its Ace', () => {
    const state = stateWith({
      tableau: [[], [card('hearts', 2)], [], [], [], [], []],
    });
    expect(moveTableauToFoundation(state, 1)).toBe(state);
  });

  it('flips the newly exposed tableau card', () => {
    const state = stateWith({
      tableau: [[card('spades', 5, false), card('hearts', 1)], [], [], [], [], [], []],
    });
    const moved = moveTableauToFoundation(state, 0);
    expect(moved.tableau[0][0].faceUp).toBe(true);
  });

  it('sets the status to won when the last King is placed', () => {
    const state = stateWith({
      tableau: [[card('clubs', 13)], [], [], [], [], [], []],
      foundations: {
        spades: fullFoundation('spades'),
        hearts: fullFoundation('hearts'),
        diamonds: fullFoundation('diamonds'),
        clubs: fullFoundation('clubs').slice(0, 12),
      },
    });
    const final = moveTableauToFoundation(state, 0);
    expect(final.status).toBe('won');
    expect(isWon(final)).toBe(true);
  });
});

describe('waste moves', () => {
  it('moves the waste card onto the tableau', () => {
    const state = stateWith({
      waste: [card('clubs', 10)],
      tableau: [[card('hearts', 11)], [], [], [], [], [], []],
    });
    const moved = moveWasteToTableau(state, 0);
    expect(moved.waste).toHaveLength(0);
    expect(moved.tableau[0].map((c) => c.rank)).toEqual([11, 10]);
    expect(moveWasteToTableau(state, 1)).toBe(state);
  });

  it('moves the waste card to its foundation', () => {
    const state = stateWith({ waste: [card('diamonds', 1)] });
    const moved = moveWasteToFoundation(state);
    expect(moved.foundations.diamonds).toEqual([card('diamonds', 1)]);
    expect(moved.waste).toHaveLength(0);
  });
});

describe('isWon', () => {
  it('is only true when all four foundations are complete', () => {
    expect(isWon(stateWith({}))).toBe(false);
    const won = stateWith({
      foundations: {
        spades: fullFoundation('spades'),
        hearts: fullFoundation('hearts'),
        diamonds: fullFoundation('diamonds'),
        clubs: fullFoundation('clubs'),
      },
    });
    expect(isWon(won)).toBe(true);
  });
});
