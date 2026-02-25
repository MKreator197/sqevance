import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Card, BoardCell, Suit, CardValue } from '../models/card.model';
import { Player, Team } from '../models/player.model';
import { GameState, GameConfig } from '../models/game.model';
import { BOARD_LAYOUT } from '../models/board.model';

@Injectable({
  providedIn: 'root'
})
export class GameService {
  private gameState$ = new BehaviorSubject<GameState | null>(null);
  private turnTimer: any = null;
  private readonly TURN_TIME_LIMIT = 10000; // 10 seconds
  
  // One-eyed Jacks (can remove chips)
  private oneEyedJacks = ['J♠', 'J♥'];
  
  // Two-eyed Jacks (wild - place anywhere)
  private twoEyedJacks = ['J♣', 'J♦'];

  constructor() {}

  getGameState() {
    return this.gameState$.asObservable();
  }

  getGameStateValue(): GameState | null {
    return this.gameState$.value;
  }

  getCurrentPlayer(): Player | null {
    const state = this.gameState$.value;
    return state ? state.players[state.currentPlayerIndex] : null;
  }

  initializeGame(config: GameConfig, players: Player[], teams: Team[]): void {
    const deck = this.createDeck();
    const shuffledDeck = this.shuffleDeck(deck);
    const board = this.createBoard();

    // Deal cards to players
    const cardsPerPlayer = 7;
    players.forEach((player, index) => {
      player.hand = shuffledDeck.slice(index * cardsPerPlayer, (index + 1) * cardsPerPlayer);
    });

    const remainingDeck = shuffledDeck.slice(players.length * cardsPerPlayer);

    const gameState: GameState = {
      id: Math.random().toString(36).substring(7),
      config,
      players,
      teams,
      board,
      deck: remainingDeck,
      discardPile: [],
      currentPlayerIndex: 0,
      selectedCard: null,
      winner: null,
      isStarted: true,
      createdAt: new Date()
    };

    this.gameState$.next(gameState);
    this.startTurnTimer();
  }

  createDeck(): Card[] {
    const suits: Suit[] = ['♠', '♥', '♦', '♣'];
    const values: CardValue[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
    const deck: Card[] = [];

    suits.forEach(suit => {
      values.forEach(value => {
        // Add 2 of each card (Sequence rule)
        for (let i = 0; i < 2; i++) {
          const cardStr = `${value}${suit}`;
          deck.push({
            id: `${cardStr}-${i}`,
            suit,
            value,
            displayValue: cardStr,
            isOneEyedJack: this.oneEyedJacks.includes(cardStr),
            isTwoEyedJack: this.twoEyedJacks.includes(cardStr)
          });
        }
      });
    });

    return deck;
  }

  shuffleDeck(deck: Card[]): Card[] {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  createBoard(): BoardCell[] {
    const board: BoardCell[] = [];
    
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 10; col++) {
        const cardValue = BOARD_LAYOUT[row][col];
        board.push({
          id: `${row}-${col}`,
          row,
          col,
          card: cardValue,
          chipColor: null,
          isCorner: cardValue === 'FREE',
          isLocked: false
        });
      }
    }

    return board;
  }

  playCard(cellId: string, card: Card): boolean {
    const state = this.gameState$.value;
    if (!state) return false;
    if (state.players[state.currentPlayerIndex].isBot) return false;

    const cell = state.board.find(c => c.id === cellId);
    const currentPlayer = this.getCurrentPlayer();
    
    if (!cell || !currentPlayer) return false;

    // Validate move
    if (!this.isValidMove(cell, card, currentPlayer)) {
      return false;
    }

    // Make the move
    if (card.isOneEyedJack) {
      cell.chipColor = null;
    } else {
      cell.chipColor = currentPlayer.teamId;
    }

    // Update game state
    this.updateGameStateAfterMove(state, card, currentPlayer);
    this.startTurnTimer(); // Restart timer for next player
    return true;
  }

  private isValidMove(cell: BoardCell, card: Card, player: Player): boolean {
    if (card.isTwoEyedJack) {
      return cell.chipColor === null && !cell.isCorner;
    } else if (card.isOneEyedJack) {
      return cell.chipColor !== null && 
             cell.chipColor !== player.teamId && 
             !cell.isLocked && 
             !cell.isCorner;
    } else {
      return cell.card === card.displayValue && cell.chipColor === null;
    }
  }

  private updateGameStateAfterMove(state: GameState, card: Card, player: Player): void {
    // Remove played card from hand
    player.hand = player.hand.filter(c => c.id !== card.id);

    // Draw new card if available
    if (state.deck.length > 0) {
      player.hand.push(state.deck[0]);
      state.deck = state.deck.slice(1);
    } else {
      state.discardPile.push(card);
    }

    // Check for sequences
    const sequences = this.checkSequences(state, player.teamId);
    const team = state.teams.find(t => t.id === player.teamId);
    if (team) {
      team.sequenceCount = sequences;
      if (sequences >= state.config.sequencesToWin) {
        state.winner = team;
      }
    }

    // Move to next player
    this.moveToNextPlayer(state);
  }

  private moveToNextPlayer(state: GameState): void {
    state.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
    state.selectedCard = null;
    this.gameState$.next(state);
    this.startTurnTimer();
  }

  startTurnTimer(): void {
    this.clearTurnTimer();
    this.turnTimer = setTimeout(() => this.handleTurnTimeout(), this.TURN_TIME_LIMIT);
  }

  clearTurnTimer(): void {
    if (this.turnTimer) {
      clearTimeout(this.turnTimer);
      this.turnTimer = null;
    }
  }

  private handleTurnTimeout(): void {
    const state = this.gameState$.value;
    if (!state) return;
    
    const currentPlayer = this.getCurrentPlayer();
    if (!currentPlayer || !currentPlayer.hand || currentPlayer.hand.length === 0) {
      this.moveToNextPlayer(state);
      return;
    }

    // Play a random card
    const randomCardIndex = Math.floor(Math.random() * currentPlayer.hand.length);
    const randomCard = currentPlayer.hand[randomCardIndex];
    if (!randomCard) {
      this.moveToNextPlayer(state);
      return;
    }
    
    const validCells = this.getValidCellsForCard(randomCard, currentPlayer);

    if (validCells.length > 0) {
      const randomCell = validCells[Math.floor(Math.random() * validCells.length)];
      if (randomCell) {
        this.playCard(randomCell.id, randomCard);
      } else {
        this.moveToNextPlayer(state);
      }
    } else {
      // If no valid moves, discard the card
      this.discardCard(randomCard);
    }
  }

  private getValidCellsForCard(card: Card, player: Player): BoardCell[] {
    const state = this.gameState$.value;
    if (!state) return [];
    
    return state.board.filter(cell => {
      if (card.isTwoEyedJack) {
        return cell.chipColor === null && !cell.isCorner;
      } else if (card.isOneEyedJack) {
        return cell.chipColor !== null && 
               cell.chipColor !== player.teamId && 
               !cell.isLocked && 
               !cell.isCorner;
      } else {
        return cell.card === card.displayValue && cell.chipColor === null;
      }
    });
  }

  private discardCard(card: Card): void {
    const state = this.gameState$.value;
    if (!state) return;

    const currentPlayer = this.getCurrentPlayer();
    if (!currentPlayer) {
      this.moveToNextPlayer(state);
      return;
    }
    
    // Remove the discarded card from hand
    currentPlayer.hand = currentPlayer.hand.filter(c => c.id !== card.id);
    
    // Draw new card if available
    if (state.deck.length > 0) {
      const newCard = state.deck[0];
      if (newCard) {
        currentPlayer.hand.push(newCard);
        state.deck = state.deck.slice(1);
      }
    }

    // Move to next player
    this.moveToNextPlayer(state);
  }

  checkSequences(state: GameState, teamId: string): number {
    let sequenceCount = 0;
    const checked = new Set<string>();

    // Check horizontal
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col <= 5; col++) {
        if (this.isSequence(state, row, col, 0, 1, teamId, checked)) {
          sequenceCount++;
        }
      }
    }

    // Check vertical
    for (let row = 0; row <= 5; row++) {
      for (let col = 0; col < 10; col++) {
        if (this.isSequence(state, row, col, 1, 0, teamId, checked)) {
          sequenceCount++;
        }
      }
    }

    // Check diagonal (top-left to bottom-right)
    for (let row = 0; row <= 5; row++) {
      for (let col = 0; col <= 5; col++) {
        if (this.isSequence(state, row, col, 1, 1, teamId, checked)) {
          sequenceCount++;
        }
      }
    }

    // Check diagonal (top-right to bottom-left)
    for (let row = 0; row <= 5; row++) {
      for (let col = 4; col < 10; col++) {
        if (this.isSequence(state, row, col, 1, -1, teamId, checked)) {
          sequenceCount++;
        }
      }
    }

    return sequenceCount;
  }

  isSequence(state: GameState, startRow: number, startCol: number, rowDir: number, colDir: number, teamId: string, checked: Set<string>): boolean {
    const cells: BoardCell[] = [];
    
    for (let i = 0; i < 5; i++) {
      const row = startRow + i * rowDir;
      const col = startCol + i * colDir;
      const cell = state.board.find(c => c.row === row && c.col === col);
      
      if (!cell) return false;
      cells.push(cell);
    }

    // Check if all 5 cells belong to the team (or are corners)
    const isValid = cells.every(cell => 
      cell.isCorner || cell.chipColor === teamId
    );

    if (isValid) {
      const key = cells.map(c => c.id).sort().join(',');
      if (!checked.has(key)) {
        checked.add(key);
        // Lock these cells
        cells.forEach(cell => cell.isLocked = true);
        return true;
      }
    }

    return false;
  }

  selectCard(card: Card): void {
    const state = this.gameState$.value;
    if (state) {
      state.selectedCard = card;
      this.gameState$.next(state);
    }
  }

  canPlayCard(cell: BoardCell, card: Card | null): boolean {
    if (!card) return false;
    const state = this.gameState$.value;
    if (!state) return false;

    const currentPlayer = this.getCurrentPlayer();
    if (!currentPlayer) return false;
    
    return this.isValidMove(cell, card, currentPlayer);
  }

  resetGame(): void {
    this.gameState$.next(null);
  }
}