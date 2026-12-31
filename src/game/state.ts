import { ACE, KING, SUITS, type Card, type GameState } from './types';

export function isRed(card: Card): boolean {
  return card.suit === 'hearts' || card.suit === 'diamonds';
}

export function initialState(deck: Card[]): GameState {
  const stock = [...deck];
  const tableau: Card[][] = [];
  for (let column = 0; column < 7; column++) {
    const cards: Card[] = [];
    for (let i = 0; i <= column; i++) {
      const card = stock.pop();
      if (!card) {
        throw new Error('Deck must contain at least 28 cards');
      }
      cards.push({ ...card, faceUp: i === column });
    }
    tableau.push(cards);
  }
  return {
    stock,
    waste: [],
    tableau,
    foundations: { spades: [], hearts: [], diamonds: [], clubs: [] },
    status: 'playing',
  };
}

export function canMoveOntoTableau(card: Card, column: Card[]): boolean {
  if (!card.faceUp) {
    return false;
  }
  const top = column[column.length - 1];
  if (!top) {
    return card.rank === KING;
  }
  return top.faceUp && isRed(top) !== isRed(card) && card.rank === top.rank - 1;
}

export function canMoveToFoundation(card: Card, foundation: Card[]): boolean {
  if (!card.faceUp) {
    return false;
  }
  const top = foundation[foundation.length - 1];
  if (!top) {
    return card.rank === ACE;
  }
  return top.suit === card.suit && card.rank === top.rank + 1;
}

export function isWon(state: GameState): boolean {
  return SUITS.every((suit) => state.foundations[suit].length === 13);
}

function withStatus(state: GameState): GameState {
  return isWon(state) ? { ...state, status: 'won' } : state;
}

function flipTop(column: Card[]): Card[] {
  const top = column[column.length - 1];
  if (top && !top.faceUp) {
    return [...column.slice(0, -1), { ...top, faceUp: true }];
  }
  return column;
}

export function isValidSequence(cards: Card[]): boolean {
  return (
    cards.every((card) => card.faceUp) &&
    cards.slice(1).every((card, index) => {
      const previous = cards[index];
      return isRed(previous) !== isRed(card) && card.rank === previous.rank - 1;
    })
  );
}

export function drawFromStock(state: GameState): GameState {
  const card = state.stock[state.stock.length - 1];
  if (!card) {
    return state;
  }
  return {
    ...state,
    stock: state.stock.slice(0, -1),
    waste: [...state.waste, { ...card, faceUp: true }],
  };
}

export function recycleWaste(state: GameState): GameState {
  if (state.waste.length === 0 || state.stock.length > 0) {
    return state;
  }
  return {
    ...state,
    stock: state.waste
      .map((card) => ({ ...card, faceUp: false }))
      .reverse(),
    waste: [],
  };
}

export function moveTableauToTableau(
  state: GameState,
  from: number,
  cardIndex: number,
  to: number,
): GameState {
  const source = state.tableau[from];
  const target = state.tableau[to];
  if (from === to || !source || !target || cardIndex < 0 || cardIndex >= source.length) {
    return state;
  }
  const moving = source.slice(cardIndex);
  if (!isValidSequence(moving) || !canMoveOntoTableau(moving[0], target)) {
    return state;
  }
  const tableau = state.tableau.map((column, index) => {
    if (index === from) {
      return flipTop(column.slice(0, cardIndex));
    }
    if (index === to) {
      return [...column, ...moving];
    }
    return column;
  });
  return withStatus({ ...state, tableau });
}

export function moveTableauToFoundation(
  state: GameState,
  from: number,
): GameState {
  const source = state.tableau[from];
  const card = source?.[source.length - 1];
  if (!card || !canMoveToFoundation(card, state.foundations[card.suit])) {
    return state;
  }
  const tableau = state.tableau.map((column, index) =>
    index === from ? flipTop(column.slice(0, -1)) : column,
  );
  return withStatus({
    ...state,
    tableau,
    foundations: {
      ...state.foundations,
      [card.suit]: [...state.foundations[card.suit], card],
    },
  });
}

export function moveWasteToTableau(state: GameState, to: number): GameState {
  const card = state.waste[state.waste.length - 1];
  const target = state.tableau[to];
  if (!card || !target || !canMoveOntoTableau(card, target)) {
    return state;
  }
  return {
    ...state,
    waste: state.waste.slice(0, -1),
    tableau: state.tableau.map((column, index) =>
      index === to ? [...column, card] : column,
    ),
  };
}

export function moveWasteToFoundation(state: GameState): GameState {
  const card = state.waste[state.waste.length - 1];
  if (!card || !canMoveToFoundation(card, state.foundations[card.suit])) {
    return state;
  }
  return withStatus({
    ...state,
    waste: state.waste.slice(0, -1),
    foundations: {
      ...state.foundations,
      [card.suit]: [...state.foundations[card.suit], card],
    },
  });
}
