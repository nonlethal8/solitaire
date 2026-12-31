import { describe, expect, it } from 'vitest';
import { applyTap } from './interaction';
import { card, stateWith } from './testing';

describe('stock taps', () => {
  it('draws a card when the stock is not empty', () => {
    const state = stateWith({ stock: [card('spades', 5, false)] });
    const result = applyTap(state, null, { type: 'stock' });
    expect(result.state.waste).toEqual([card('spades', 5, true)]);
    expect(result.selection).toBeNull();
  });

  it('recycles the waste when the stock is empty', () => {
    const state = stateWith({ waste: [card('hearts', 4)] });
    const result = applyTap(state, null, { type: 'stock' });
    expect(result.state.stock).toHaveLength(1);
    expect(result.state.waste).toHaveLength(0);
  });
});

describe('selecting cards', () => {
  it('selects a face up tableau card and deselects on a second tap', () => {
    const state = stateWith({
      tableau: [[card('spades', 7)], [], [], [], [], [], []],
    });
    const selected = applyTap(state, null, {
      type: 'tableau',
      column: 0,
      cardIndex: 0,
    });
    expect(selected.selection).toEqual({ zone: 'tableau', column: 0, cardIndex: 0 });
    const deselected = applyTap(selected.state, selected.selection, {
      type: 'tableau',
      column: 0,
      cardIndex: 0,
    });
    expect(deselected.selection).toBeNull();
  });

  it('does not select a face down card', () => {
    const state = stateWith({
      tableau: [[card('spades', 7, false)], [], [], [], [], [], []],
    });
    const result = applyTap(state, null, {
      type: 'tableau',
      column: 0,
      cardIndex: 0,
    });
    expect(result.selection).toBeNull();
  });

  it('selects the waste', () => {
    const state = stateWith({ waste: [card('hearts', 4)] });
    const result = applyTap(state, null, { type: 'waste' });
    expect(result.selection).toEqual({ zone: 'waste' });
  });
});

describe('moving by tapping', () => {
  it('moves a selected card to a valid target column', () => {
    const state = stateWith({
      tableau: [[card('spades', 7)], [card('hearts', 6)], [], [], [], [], []],
    });
    const selected = applyTap(state, null, {
      type: 'tableau',
      column: 1,
      cardIndex: 0,
    });
    const moved = applyTap(selected.state, selected.selection, {
      type: 'tableau',
      column: 0,
      cardIndex: 0,
    });
    expect(moved.state.tableau[0].map((c) => c.rank)).toEqual([7, 6]);
    expect(moved.selection).toBeNull();
  });

  it('moves the waste card to the tableau', () => {
    const state = stateWith({
      waste: [card('clubs', 10)],
      tableau: [[card('hearts', 11)], [], [], [], [], [], []],
    });
    const selected = applyTap(state, null, { type: 'waste' });
    const moved = applyTap(selected.state, selected.selection, {
      type: 'tableau',
      column: 0,
      cardIndex: 0,
    });
    expect(moved.state.tableau[0].map((c) => c.rank)).toEqual([11, 10]);
    expect(moved.selection).toBeNull();
  });

  it('moves a selected Ace to the foundation', () => {
    const state = stateWith({
      tableau: [[card('hearts', 1)], [], [], [], [], [], []],
    });
    const selected = applyTap(state, null, {
      type: 'tableau',
      column: 0,
      cardIndex: 0,
    });
    const moved = applyTap(selected.state, selected.selection, {
      type: 'foundation',
      suit: 'hearts',
    });
    expect(moved.state.foundations.hearts).toHaveLength(1);
    expect(moved.selection).toBeNull();
  });

  it('keeps the selection when the foundation move is invalid', () => {
    const state = stateWith({
      tableau: [[card('hearts', 2)], [], [], [], [], [], []],
    });
    const selected = applyTap(state, null, {
      type: 'tableau',
      column: 0,
      cardIndex: 0,
    });
    const result = applyTap(selected.state, selected.selection, {
      type: 'foundation',
      suit: 'hearts',
    });
    expect(result.state).toBe(state);
    expect(result.selection).toEqual(selected.selection);
  });

  it('ignores foundation taps for cards that are not on top', () => {
    const state = stateWith({
      tableau: [[card('spades', 2), card('hearts', 1)], [], [], [], [], [], []],
    });
    const selected = applyTap(state, null, {
      type: 'tableau',
      column: 0,
      cardIndex: 0,
    });
    expect(selected.selection).toEqual({ zone: 'tableau', column: 0, cardIndex: 0 });
    const result = applyTap(selected.state, selected.selection, {
      type: 'foundation',
      suit: 'spades',
    });
    expect(result.state).toBe(state);
    expect(result.selection).toEqual(selected.selection);
  });

  it('switches the selection when tapping an invalid target column', () => {
    const state = stateWith({
      tableau: [
        [card('spades', 7)],
        [card('hearts', 6)],
        [card('clubs', 3)],
        [],
        [],
        [],
        [],
      ],
    });
    const selected = applyTap(state, null, {
      type: 'tableau',
      column: 1,
      cardIndex: 0,
    });
    const result = applyTap(selected.state, selected.selection, {
      type: 'tableau',
      column: 2,
      cardIndex: 0,
    });
    expect(result.state).toBe(state);
    expect(result.selection).toEqual({ zone: 'tableau', column: 2, cardIndex: 0 });
  });
});
