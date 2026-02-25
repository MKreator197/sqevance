import { Player, Team } from './player.model';
import { BoardCell, Card } from './card.model';

export interface BotConfig {
  count: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface GameConfig {
  playerCount: number;
  teamMode: '2teams' | '3teams' | 'individual';
  sequencesToWin: number;
  roomCode: string;
  isSinglePlayer: boolean;
  bots?: BotConfig;
}

export interface GameState {
  id: string;
  config: GameConfig;
  players: Player[];
  teams: Team[];
  board: BoardCell[];
  deck: Card[];
  discardPile: Card[];
  currentPlayerIndex: number;
  selectedCard: Card | null;
  winner: Team | null;
  isStarted: boolean;
  createdAt: Date;
} 
