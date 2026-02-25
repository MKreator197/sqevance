import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

interface Player {
  id: string;
  name: string;
  teamId: string | null;
  avatarColor: string;
}

interface Team {
  id: string;
  name: string;
  color: string;
  players: Player[];
}

@Component({
  selector: 'app-team-selection',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './team-selection.component.html',
  styleUrls: ['./team-selection.component.css']
})
export class TeamSelectionComponent implements OnInit {
  players: Player[] = [];
  teams: Team[] = [];
  playerName: string = '';
  isHost: boolean = false;
  teamMode: '2teams' | '3teams' = '2teams';

  constructor(private router: Router) {}

  ngOnInit() {
    this.playerName = localStorage.getItem('playerName') || '';
    this.isHost = localStorage.getItem('isHost') === 'true';

    if (!this.playerName) {
      this.router.navigate(['/']);
      return;
    }

    // Load real players from lobby
    this.loadPlayersFromLobby();
    this.initializeTeams();
    this.autoAssignTeams();
  }

  loadPlayersFromLobby() {
    const lobbyData = localStorage.getItem('lobbyPlayers');
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B88B', '#ABEBC6'];
    
    if (lobbyData) {
      const lobbyPlayers = JSON.parse(lobbyData);
      this.players = lobbyPlayers.map((p: any, index: number) => ({
        id: p.id,
        name: p.name,
        teamId: null,
        avatarColor: colors[index % colors.length]
      }));
    } else {
      // Fallback - only current player
      this.players = [{
        id: '1',
        name: this.playerName,
        teamId: null,
        avatarColor: colors[0]
      }];
    }
  }

  initializeTeams() {
    if (this.teamMode === '2teams') {
      this.teams = [
        { id: 'team1', name: 'Team Red', color: '#e74c3c', players: [] },
        { id: 'team2', name: 'Team Blue', color: '#3498db', players: [] }
      ];
    } else {
      this.teams = [
        { id: 'team1', name: 'Team Red', color: '#e74c3c', players: [] },
        { id: 'team2', name: 'Team Blue', color: '#3498db', players: [] },
        { id: 'team3', name: 'Team Green', color: '#2ecc71', players: [] }
      ];
    }
  }

  autoAssignTeams() {
    const playersPerTeam = Math.ceil(this.players.length / this.teams.length);
    
    this.players.forEach((player, index) => {
      const teamIndex = Math.floor(index / playersPerTeam);
      const team = this.teams[teamIndex];
      player.teamId = team.id;
      team.players.push(player);
    });
  }

  movePlayerToTeam(player: Player, targetTeamId: string) {
    if (!this.isHost) return;

    // Remove from old team
    this.teams.forEach(team => {
      team.players = team.players.filter(p => p.id !== player.id);
    });

    // Add to new team
    const targetTeam = this.teams.find(t => t.id === targetTeamId);
    if (targetTeam) {
      player.teamId = targetTeamId;
      targetTeam.players.push(player);
    }
  }

  switchTeamMode() {
    if (!this.isHost) return;
    
    this.teamMode = this.teamMode === '2teams' ? '3teams' : '2teams';
    this.initializeTeams();
    this.autoAssignTeams();
  }

  isTeamBalanced(): boolean {
    const teamSizes = this.teams.map(t => t.players.length);
    const maxSize = Math.max(...teamSizes);
    const minSize = Math.min(...teamSizes);
    return (maxSize - minSize) <= 1;
  }

  startGame() {
    if (!this.isHost) return;

    if (!this.isTeamBalanced()) {
      alert('Teams must be balanced! (Max difference: 1 player)');
      return;
    }

    if (this.teams.some(t => t.players.length === 0)) {
      alert('All teams must have at least one player!');
      return;
    }

    localStorage.setItem('teams', JSON.stringify(this.teams));
    this.router.navigate(['/game']);
  }

  goBack() {
    this.router.navigate(['/lobby']);
  }
}