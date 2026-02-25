 
export type Suit = '♠' | '♥' | '♦' | '♣';
export type CardValue = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';

export interface Card {
  id: string;
  suit: Suit;
  value: CardValue;
  displayValue: string;
  isOneEyedJack?: boolean; // J♠ and J♥ (remove opponent's chip)
  isTwoEyedJack?: boolean; // J♣ and J♦ (place anywhere)
}

export interface BoardCell {
  id: string;
  row: number;
  col: number;
  card: string; // Card representation like "2♠"
  chipColor: string | null; // Team color
  isCorner: boolean;
  isLocked: boolean; // Part of completed sequence
}