import { isRed } from './game/state';
import type { Card, Rank, Suit } from './game/types';

export const SUIT_SYMBOLS: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

function rankLabel(rank: Rank): string {
  if (rank === 1) return 'A';
  if (rank === 11) return 'J';
  if (rank === 12) return 'Q';
  if (rank === 13) return 'K';
  return String(rank);
}

interface CardViewProps {
  card: Card;
  selected?: boolean;
  onClick: () => void;
}

export function CardView({ card, selected = false, onClick }: CardViewProps) {
  const classes = ['card'];
  if (!card.faceUp) {
    classes.push('card-back');
  } else if (isRed(card)) {
    classes.push('red');
  }
  if (selected) {
    classes.push('selected');
  }
  return (
    <button
      type="button"
      className={classes.join(' ')}
      onClick={onClick}
      aria-label={
        card.faceUp
          ? `${rankLabel(card.rank)} ${SUIT_SYMBOLS[card.suit]}`
          : 'Omlaag liggende kaart'
      }
    >
      {card.faceUp && (
        <>
          <span className="rank">{rankLabel(card.rank)}</span>
          <span className="suit">{SUIT_SYMBOLS[card.suit]}</span>
        </>
      )}
    </button>
  );
}
