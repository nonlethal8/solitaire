import {
  drawFromStock,
  isValidSequence,
  moveTableauToFoundation,
  moveTableauToTableau,
  moveWasteToFoundation,
  moveWasteToTableau,
  recycleWaste,
} from './state';
import type { GameState, Suit } from './types';

export type Selection =
  | { zone: 'waste' }
  | { zone: 'tableau'; column: number; cardIndex: number }
  | null;

export type TapTarget =
  | { type: 'stock' }
  | { type: 'waste' }
  | { type: 'foundation'; suit: Suit }
  | { type: 'tableau'; column: number; cardIndex: number };

export interface TapResult {
  state: GameState;
  selection: Selection;
}

function selectableTableauCard(
  state: GameState,
  column: number,
  cardIndex: number,
): boolean {
  const cards = state.tableau[column];
  const card = cards[cardIndex];
  return !!card && card.faceUp && isValidSequence(cards.slice(cardIndex));
}

export function applyTap(
  state: GameState,
  selection: Selection,
  target: TapTarget,
): TapResult {
  switch (target.type) {
    case 'stock': {
      const next =
        state.stock.length > 0 ? drawFromStock(state) : recycleWaste(state);
      return { state: next, selection: null };
    }
    case 'waste': {
      if (selection) {
        return { state, selection: null };
      }
      if (state.waste.length === 0) {
        return { state, selection: null };
      }
      return { state, selection: { zone: 'waste' } };
    }
    case 'foundation': {
      if (!selection) {
        return { state, selection };
      }
      if (selection.zone === 'waste') {
        const moved = moveWasteToFoundation(state);
        return moved === state
          ? { state, selection }
          : { state: moved, selection: null };
      }
      const column = state.tableau[selection.column];
      if (selection.cardIndex !== column.length - 1) {
        return { state, selection };
      }
      const moved = moveTableauToFoundation(state, selection.column);
      return moved === state
        ? { state, selection }
        : { state: moved, selection: null };
    }
    case 'tableau': {
      if (!selection) {
        return selectableTableauCard(state, target.column, target.cardIndex)
          ? {
              state,
              selection: {
                zone: 'tableau',
                column: target.column,
                cardIndex: target.cardIndex,
              },
            }
          : { state, selection: null };
      }
      if (selection.zone === 'tableau' && selection.column === target.column) {
        if (selection.cardIndex === target.cardIndex) {
          return { state, selection: null };
        }
        return selectableTableauCard(state, target.column, target.cardIndex)
          ? {
              state,
              selection: {
                zone: 'tableau',
                column: target.column,
                cardIndex: target.cardIndex,
              },
            }
          : { state, selection: null };
      }
      const moved =
        selection.zone === 'waste'
          ? moveWasteToTableau(state, target.column)
          : moveTableauToTableau(
              state,
              selection.column,
              selection.cardIndex,
              target.column,
            );
      if (moved !== state) {
        return { state: moved, selection: null };
      }
      return selectableTableauCard(state, target.column, target.cardIndex)
        ? {
            state,
            selection: {
              zone: 'tableau',
              column: target.column,
              cardIndex: target.cardIndex,
            },
          }
        : { state, selection: null };
    }
  }
}
