 import { Card } from './card.model';

export interface Player {
  id: string;
  name: string;
  hand: Card[];
  teamId: string;
  isActive: boolean;
  isOnline: boolean;
  isBot?: boolean;
  isReady?: boolean;
  score?: number;
  avatarColor: string;
}

export interface Team {
  id: string;
  name: string;
  color: string;
  playerIds: string[];
  sequenceCount: number;
}
