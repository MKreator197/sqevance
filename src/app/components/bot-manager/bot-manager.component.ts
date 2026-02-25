import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Bot } from '../../services/bot.service';

@Component({
  selector: 'app-bot-manager',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bot-manager.component.html',
  styleUrls: ['./bot-manager.component.css']
})
export class BotManagerComponent {
  @Input() maxBots: number = 3;
  @Input() bots: Bot[] = [];
  @Output() addBot = new EventEmitter<'easy' | 'medium' | 'hard'>();
  @Output() removeBot = new EventEmitter<string>();
  
  selectedDifficulty: 'easy' | 'medium' | 'hard' = 'medium';

  get canAddMoreBots(): boolean {
    return this.bots.length < this.maxBots;
  }

  onAddBot(): void {
    if (this.canAddMoreBots) {
      this.addBot.emit(this.selectedDifficulty);
    }
  }

  onRemoveBot(botId: string): void {
    this.removeBot.emit(botId);
  }

  getDifficultyColor(difficulty: string): string {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
}
