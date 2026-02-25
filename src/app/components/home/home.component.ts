import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  playerName: string = '';
  roomCode: string = '';

  constructor(private router: Router) {}

  createRoom() {
    if (this.playerName.trim()) {
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      localStorage.setItem('playerName', this.playerName);
      localStorage.setItem('roomCode', code);
      localStorage.setItem('isHost', 'true');
      this.router.navigate(['/lobby']);
    }
  }

  joinRoom() {
    if (this.playerName.trim() && this.roomCode.trim()) {
      localStorage.setItem('playerName', this.playerName);
      localStorage.setItem('roomCode', this.roomCode.toUpperCase());
      localStorage.setItem('isHost', 'false');
      this.router.navigate(['/lobby']);
    }
  }
}