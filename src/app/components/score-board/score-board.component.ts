import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Team } from '../../models/player.model';

@Component({
  selector: 'app-score-board',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './score-board.component.html',
  styleUrls: ['./score-board.component.css']
})
export class ScoreBoardComponent {
  @Input() teams: Team[] = [];
  @Input() sequencesToWin: number = 2;

  getProgressPercentage(team: Team): number {
    return (team.sequenceCount / this.sequencesToWin) * 100;
  }

  getProgressColor(team: Team): string {
    const percentage = this.getProgressPercentage(team);
    if (percentage >= 100) return '#2ecc71';
    if (percentage >= 50) return '#f39c12';
    return team.color;
  }
}