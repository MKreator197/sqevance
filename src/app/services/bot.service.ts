import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { Card, BoardCell } from '../models/card.model';
import { Player } from '../models/player.model';

export interface Bot extends Player {
  difficulty: 'easy' | 'medium' | 'hard';
  isBot: true;
  isReady: boolean;
  score: number;
}

type BotMove = {
  botId: string;
  card: Card;
  cell: BoardCell;
};

@Injectable({
  providedIn: 'root'
})
export class BotService {
  private bots: Bot[] = [];
  private maxBots = 3;
  private botFirstNames = ['Alice', 'Bob', 'Charlie', 'Dave', 'Eve'];
  private botLastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones'];
  
  bots$ = new BehaviorSubject<Bot[]>([]);
  botMove$ = new Subject<BotMove>();
  private botTurnInterval: any = null;

  constructor() {}

  private generateBotName(): string {
    const firstName = this.botFirstNames[Math.floor(Math.random() * this.botFirstNames.length)];
    const lastName = this.botLastNames[Math.floor(Math.random() * this.botLastNames.length)];
    return `Bot-${firstName}-${lastName}`;
  }

  addBot(difficulty: 'easy' | 'medium' | 'hard' = 'medium'): boolean {
    if (this.bots.length >= this.maxBots) {
      console.warn('Maximum number of bots reached');
      return false;
    }

    const newBot: Bot = {
      id: `bot-${Date.now()}`,
      name: this.generateBotName(),
      difficulty,
      score: 0,
      isBot: true,
      hand: [],
      isReady: true,
      teamId: '1', // Default team, can be updated based on game logic
      avatarColor: this.getRandomColor(),
      isActive: true,  // Default to active when created
      isOnline: true   // Default to online when created
    };

    this.bots.push(newBot);
    this.bots$.next([...this.bots]);
    return true;
  }

  private getRandomColor(): string {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B88B', '#ABEBC6'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  removeBot(botId: string): void {
    this.bots = this.bots.filter(bot => bot.id !== botId);
    this.bots$.next([...this.bots]);
  }

  removeAllBots(): void {
    this.bots = [];
    this.bots$.next([]);
    this.stopBotTurns();
  }

  getBots(): Bot[] {
    return [...this.bots];
  }

  startBotTurns(players: Player[], currentPlayerId: string): void {
    this.stopBotTurns();
    
    this.botTurnInterval = setInterval(() => {
      const currentPlayer = players.find(p => p.id === currentPlayerId);
      if (currentPlayer && this.isBot(currentPlayer.id)) {
        this.makeBotMove(currentPlayer as Bot);
      }
    }, 2000); // Bot thinks for 2 seconds before making a move
  }

  stopBotTurns(): void {
    if (this.botTurnInterval) {
      clearInterval(this.botTurnInterval);
      this.botTurnInterval = null;
    }
  }

  private isBot(playerId: string): boolean {
    return this.bots.some(bot => bot.id === playerId);
  }

  private makeBotMove(bot: Bot): void {
    if (!bot.hand || bot.hand.length === 0) {
      console.warn(`Bot ${bot.name} has no cards to play`);
      return;
    }

    // Simple AI: Pick a random card from hand
    const randomCardIndex = Math.floor(Math.random() * bot.hand.length);
    const selectedCard = bot.hand[randomCardIndex];
    
    // For now, just simulate a move on a random cell
    // In a real implementation, you would need access to the game board
    // and implement more sophisticated AI based on difficulty
    const fakeCell: BoardCell = {
      id: '0-0',
      row: Math.floor(Math.random() * 10),
      col: Math.floor(Math.random() * 10),
      card: '',
      chipColor: null,
      isCorner: false,
      isLocked: false
    };

    // Emit the bot's move
    this.botMove$.next({
      botId: bot.id,
      card: selectedCard,
      cell: fakeCell
    });
    
    console.log(`Bot ${bot.name} (${bot.difficulty}) played ${selectedCard.displayValue} at (${fakeCell.row},${fakeCell.col})`);
  }
}
