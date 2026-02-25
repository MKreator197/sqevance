import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BotManagerComponent } from '../bot-manager/bot-manager.component';
import { Bot, BotService } from '../../services/bot.service';

interface LobbyPlayer {
  id: string;
  name: string;
  isHost: boolean;
  isReady: boolean;
  avatarColor: string;
}

@Component({
  selector: 'app-lobby',
  standalone: true,
  imports: [CommonModule, FormsModule, BotManagerComponent],
  templateUrl: './lobby.component.html',
  styleUrls: ['./lobby.component.css']
})
export class LobbyComponent implements OnInit, OnDestroy {
  roomCode: string = '';
  playerName: string = '';
  isHost: boolean = false;
  players: LobbyPlayer[] = [];
  isReady: boolean = false;
  selectedPlayerCount: number = 4;
  isSinglePlayer: boolean = false;
  Math = Math; // Add this line to fix Math error
  
  avatarColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B88B', '#ABEBC6'];

  constructor(
    private router: Router,
    public botService: BotService
  ) {}

  ngOnInit() {
    this.roomCode = localStorage.getItem('roomCode') || '';
    this.playerName = localStorage.getItem('playerName') || '';
    this.isHost = localStorage.getItem('isHost') === 'true';

    if (!this.roomCode || !this.playerName) {
      this.router.navigate(['/']);
      return;
    }

    const currentPlayer: LobbyPlayer = {
      id: this.generateId(),
      name: this.playerName,
      isHost: this.isHost,
      isReady: false,
      avatarColor: this.avatarColors[0]
    };
    
    this.players = [currentPlayer];
    //this.simulateOtherPlayers();
  }

  ngOnDestroy() {}

  simulateOtherPlayers() {
    const demoNames = ['Rahul', 'Priya', 'Amit', 'Sneha', 'Vikram', 'Pooja'];
    
    setTimeout(() => {
      if (this.players.length < 3) {
        this.addSimulatedPlayer(demoNames[this.players.length - 1]);
      }
    }, 2000);
  }

  addSimulatedPlayer(name: string) {
    const newPlayer: LobbyPlayer = {
      id: this.generateId(),
      name: name,
      isHost: false,
      isReady: false,
      avatarColor: this.avatarColors[this.players.length % this.avatarColors.length]
    };
    this.players.push(newPlayer);
  }

  generateId(): string {
    return Math.random().toString(36).substring(2, 11);
  }

  toggleReady() {
    this.isReady = !this.isReady;
    const currentPlayer = this.players.find(p => p.name === this.playerName);
    if (currentPlayer) {
      currentPlayer.isReady = this.isReady;
    }
  }

  copyRoomCode() {
    navigator.clipboard.writeText(this.roomCode);
    alert('Room code copied: ' + this.roomCode);
  }

  leaveLobby() {
    localStorage.removeItem('roomCode');
    localStorage.removeItem('playerName');
    localStorage.removeItem('isHost');
    this.router.navigate(['/']);
  }

  startGame(): void {
    if (this.isSinglePlayer) {
      // In single-player mode, add bots if needed
      const bots = this.botService.getBots();
      console.log('Starting single-player game with bots:', bots);
      
      if (this.players.length + bots.length < 2) {
        alert('You need at least 1 bot to start a single-player game!');
        return;
      }
      
      this.router.navigate(['/game']);
    } else {
      // Multiplayer mode
      const readyPlayers = this.players.filter(p => p.isReady || p.isHost);
      
      if (readyPlayers.length < 2) {
        alert('At least 2 players must be ready!');
        return;
      }

      if (this.players.length >= 4) {
        this.router.navigate(['/team-selection']);
      } else {
        this.router.navigate(['/game']);
      }
    }
  }

  canStartGame(): boolean {
    if (!this.isHost) return false;
    
    const readyPlayers = this.players.filter(p => p.isReady || p.isHost).length;
    const botCount = this.botService.getBots().length;
    
    if (this.isSinglePlayer) {
      // In single player, need at least 1 human and at least 1 bot, max 3 bots
      return readyPlayers >= 1 && botCount > 0 && botCount <= 3;
    } else {
      // In multiplayer, need at least 2 human players (no bots)
      return readyPlayers >= 2 && botCount === 0;
    }
  }

  toggleSinglePlayerMode(): void {
    this.isSinglePlayer = !this.isSinglePlayer;
    if (!this.isSinglePlayer) {
      // Clear bots when switching back to multiplayer
      this.botService.removeAllBots();
    }
  }

  addBot() {
    if (this.players.length >= 10) return;
    
    const botNames = ['Bot Alpha', 'Bot Beta', 'Bot Gamma', 'Bot Delta', 'Bot Omega'];
    const botName = botNames[Math.floor(Math.random() * botNames.length)];
    
    const bot: LobbyPlayer = {
      id: this.generateId(),
      name: botName + ' ' + Math.floor(Math.random() * 1000),
      isHost: false,
      isReady: true,
      avatarColor: this.avatarColors[this.players.length % this.avatarColors.length]
    };
    
    this.players.push(bot);
  }

  getReadyPlayersCount(): number {
    return this.players.filter(p => p.isReady || p.isHost).length;
  }

  onAddBot(difficulty: 'easy' | 'medium' | 'hard'): void {
    this.botService.addBot(difficulty);
  }

  onRemoveBot(botId: string): void {
    this.botService.removeBot(botId);
  }
}