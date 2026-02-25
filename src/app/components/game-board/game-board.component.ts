import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { GameService } from '../../services/game.service';
import { GameState, GameConfig } from '../../models/game.model';
import { Card, BoardCell } from '../../models/card.model';
import { Player, Team } from '../../models/player.model';
import { CardComponent } from '../card/card.component';
import { PlayerHandComponent } from '../player-hand/player-hand.component';
import { ScoreBoardComponent } from '../score-board/score-board.component';

@Component({
  selector: 'app-game-board',
  standalone: true,
  imports: [CommonModule,  PlayerHandComponent, ScoreBoardComponent],
  templateUrl: './game-board.component.html',
  styleUrls: ['./game-board.component.css']
})
export class GameBoardComponent implements OnInit, OnDestroy {
  gameState: GameState | null = null;
  currentPlayer: Player | null = null;
  selectedCard: Card | null = null;
  playerName: string = '';
  
  private subscription?: Subscription;

  constructor(
    public gameService: GameService,
    private router: Router
  ) {}

  ngOnInit() {
    this.playerName = localStorage.getItem('playerName') || '';
    
    if (!this.playerName) {
      this.router.navigate(['/']);
      return;
    }

    // Initialize game
    this.initializeGame();

    // Subscribe to game state
    this.subscription = this.gameService.getGameState().subscribe(state => {
      this.gameState = state;
      this.currentPlayer = this.gameService.getCurrentPlayer();
      this.selectedCard = state?.selectedCard || null;
    });
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  initializeGame() {
  const teamsData = localStorage.getItem('teams');
  let teams: Team[] = [];
  let players: Player[] = [];

  if (teamsData) {
    const parsedTeams: any[] = JSON.parse(teamsData);
    
    parsedTeams.forEach((team: any) => {
      const teamPlayers: Player[] = [];
      
      // Create players from team data
      if (team.players && Array.isArray(team.players)) {
        team.players.forEach((playerData: any) => {
          const player: Player = {
            id: playerData.id || Math.random().toString(36).substring(7),
            name: playerData.name,
            hand: [],
            teamId: team.id,
            isActive: true,
            isOnline: true,
            avatarColor: playerData.avatarColor || '#FF6B6B'
          };
          players.push(player);
          teamPlayers.push(player);
        });
      }

      // Create team with playerIds
      teams.push({
        id: team.id,
        name: team.name,
        color: team.color,
        playerIds: teamPlayers.map(p => p.id),
        sequenceCount: 0
      });
    });
  } else {
    // Default 2 players for testing
    const colors = ['#FF6B6B', '#4ECDC4'];
    teams = [
      { id: 'team1', name: 'Team Red', color: '#e74c3c', playerIds: ['1'], sequenceCount: 0 },
      { id: 'team2', name: 'Team Blue', color: '#3498db', playerIds: ['2'], sequenceCount: 0 }
    ];

    players = [
      {
        id: '1',
        name: this.playerName,
        hand: [],
        teamId: 'team1',
        isActive: true,
        isOnline: true,
        avatarColor: colors[0]
      },
      {
        id: '2',
        name: 'Computer',
        hand: [],
        teamId: 'team2',
        isActive: true,
        isOnline: true,
        avatarColor: colors[1]
      }
    ];
  }

  const config: GameConfig = {
    playerCount: players.length,
    teamMode: teams.length === 2 ? '2teams' : '3teams',
    sequencesToWin: 2,
    roomCode: localStorage.getItem('roomCode') || '',
    isSinglePlayer: players.some(p => p.name === 'Computer'),
    bots: players.some(p => p.name === 'Computer') ? { count: 1, difficulty: 'medium' } : undefined
  };

  this.gameService.initializeGame(config, players, teams);
}

  onCellClick(cell: BoardCell) {
    if (!this.selectedCard || !this.gameState) return;
    
    // Check if it's current player's turn
    const currentPlayer = this.gameState.players[this.gameState.currentPlayerIndex];
    if (currentPlayer.name !== this.playerName) {
      return; // Not your turn
    }

    // Check if move is valid
    if (!this.gameService.canPlayCard(cell, this.selectedCard)) {
      return;
    }

    // Play the card
    const success = this.gameService.playCard(cell.id, this.selectedCard);
    
    if (success && this.gameState.winner) {
      setTimeout(() => {
        alert(`🎉 ${this.gameState?.winner?.name} wins!`);
      }, 500);
    }
  }

  onCardSelect(card: Card) {
    this.gameService.selectCard(card);
  }

  getCellClass(cell: BoardCell): string {
    let classes = 'board-cell';
    
    if (cell.isCorner) {
      classes += ' corner';
    }
    
    if (cell.chipColor) {
      classes += ' has-chip';
    }
    
    if (cell.isLocked) {
      classes += ' locked';
    }
    
    if (this.selectedCard && this.gameService.canPlayCard(cell, this.selectedCard)) {
      classes += ' playable';
    }
    
    return classes;
  }

  getChipColor(cell: BoardCell): string {
    if (!cell.chipColor) return '';
    const team = this.gameState?.teams.find(t => t.id === cell.chipColor);
    return team?.color || '';
  }

  isCurrentPlayerTurn(): boolean {
    if (!this.gameState) return false;
    const currentPlayer = this.gameState.players[this.gameState.currentPlayerIndex];
    return currentPlayer.name === this.playerName;
  }

  getCurrentPlayerHand(): Card[] {
    if (!this.gameState) return [];
    const player = this.gameState.players.find(p => p.name === this.playerName);
    return player?.hand || [];
  }

  quitGame() {
    if (confirm('Are you sure you want to quit?')) {
      this.gameService.resetGame();
      this.router.navigate(['/']);
    }
  }

  getCardColor(card: string): string {
    if (card.includes('♥') || card.includes('♦')) {
      return 'red';
    }
    return 'black';
  }
}