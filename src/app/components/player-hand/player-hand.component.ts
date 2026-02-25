import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Card } from '../../models/card.model';
import { CardComponent } from '../card/card.component';

@Component({
  selector: 'app-player-hand',
  standalone: true,
  imports: [CommonModule, CardComponent],
  templateUrl: './player-hand.component.html',
  styleUrls: ['./player-hand.component.css']
})
export class PlayerHandComponent {
  @Input() hand: Card[] = [];
  @Input() selectedCard: Card | null = null;
  @Input() isYourTurn: boolean = false;
  @Output() cardSelected = new EventEmitter<Card>();

  onCardClick(card: Card) {
    if (!this.isYourTurn) return;
    this.cardSelected.emit(card);
  }

  isCardSelected(card: Card): boolean {
    return this.selectedCard?.id === card.id;
  }

  getCardDescription(card: Card): string {
    if (card.isOneEyedJack) {
      return 'One-eyed Jack: Remove any opponent chip';
    } else if (card.isTwoEyedJack) {
      return 'Two-eyed Jack: Place chip anywhere';
    }
    return `Play on ${card.displayValue} spaces`;
  }
}