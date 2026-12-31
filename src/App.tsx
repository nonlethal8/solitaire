import { useState } from 'react';
import { CardView, SUIT_SYMBOLS } from './CardView';
import { createDeck, createRng, shuffleDeck } from './game/deck';
import { applyTap, type Selection, type TapTarget } from './game/interaction';
import { initialState } from './game/state';
import { SUITS, type GameState } from './game/types';
import './styles.css';

function newGame(): GameState {
  const seed = Math.floor(Math.random() * 2 ** 31);
  return initialState(shuffleDeck(createDeck(), createRng(seed)));
}

export default function App() {
  const [state, setState] = useState<GameState>(newGame);
  const [selection, setSelection] = useState<Selection>(null);

  function tap(target: TapTarget) {
    const result = applyTap(state, selection, target);
    setState(result.state);
    setSelection(result.selection);
  }

  function startNewGame() {
    setState(newGame());
    setSelection(null);
  }

  const stockTop = state.stock[state.stock.length - 1];
  const wasteTop = state.waste[state.waste.length - 1];

  return (
    <main className="board">
      <header className="toolbar">
        <h1>Solitaire</h1>
        <button type="button" onClick={startNewGame}>
          Nieuw spel
        </button>
      </header>
      {state.status === 'won' && <p className="win">Gewonnen! 🎉</p>}
      <section className="top-row">
        {stockTop ? (
          <CardView card={stockTop} onClick={() => tap({ type: 'stock' })} />
        ) : wasteTop ? (
          <button
            type="button"
            className="card card-empty"
            onClick={() => tap({ type: 'stock' })}
            aria-label="Waste terug in de stock"
          >
            ↻
          </button>
        ) : (
          <div className="card card-empty" />
        )}
        {wasteTop ? (
          <CardView
            card={wasteTop}
            selected={selection?.zone === 'waste'}
            onClick={() => tap({ type: 'waste' })}
          />
        ) : (
          <div className="card card-empty" />
        )}
        <div className="spacer" />
        {SUITS.map((suit) => {
          const pile = state.foundations[suit];
          const top = pile[pile.length - 1];
          return top ? (
            <CardView
              key={suit}
              card={top}
              onClick={() => tap({ type: 'foundation', suit })}
            />
          ) : (
            <button
              key={suit}
              type="button"
              className="card card-empty"
              onClick={() => tap({ type: 'foundation', suit })}
              aria-label={`Foundation ${SUIT_SYMBOLS[suit]}`}
            >
              {SUIT_SYMBOLS[suit]}
            </button>
          );
        })}
      </section>
      <section className="tableau">
        {state.tableau.map((column, columnIndex) => (
          <div className="tableau-column" key={columnIndex}>
            {column.length === 0 ? (
              <button
                type="button"
                className="card card-empty"
                onClick={() =>
                  tap({ type: 'tableau', column: columnIndex, cardIndex: 0 })
                }
                aria-label={`Lege kolom ${columnIndex + 1}`}
              />
            ) : (
              column.map((playingCard, cardIndex) => (
                <CardView
                  key={`${playingCard.suit}-${playingCard.rank}`}
                  card={playingCard}
                  selected={
                    selection?.zone === 'tableau' &&
                    selection.column === columnIndex &&
                    selection.cardIndex === cardIndex
                  }
                  onClick={() =>
                    tap({ type: 'tableau', column: columnIndex, cardIndex })
                  }
                />
              ))
            )}
          </div>
        ))}
      </section>
    </main>
  );
}
