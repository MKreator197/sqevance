import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Card } from '../../models/card.model';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.css']
})
export class CardComponent implements OnInit {
  @Input() card!: Card;
  @Input() size: 'small' | 'medium' | 'large' = 'medium';
  @Input() selected: boolean = false;

  // Suit symbols mapping
  private suitSymbols: { [key: string]: string } = {
    '♥': '♥',  // Hearts
    '♦': '♦',  // Diamonds
    '♣': '♣',  // Clubs
    '♠': '♠'   // Spades
  };

  // Card values mapping
  private valueMap: { [key: string]: string } = {
    '2': '2', '3': '3', '4': '4', '5': '5', '6': '6',
    '7': '7', '8': '8', '9': '9', '10': '10',
    'J': 'J', 'Q': 'Q', 'K': 'K', 'A': 'A'
  };

  // Card point values
  private pointValues: { [key: string]: number } = {
    '2': 2, '3': 3, '4': 4, '5': 5, '6': 6,
    '7': 7, '8': 8, '9': 9, '10': 10,
    'J': 10, 'Q': 10, 'K': 10, 'A': 11
  };

  ngOnInit() {
    if (!this.card) {
      this.card = { id: 'default', suit: '♥', value: 'A', displayValue: 'A♥' }; // Default card
    }
  }

  get isRed(): boolean {
    if (!this.card || !this.card.suit) return false;
    const suit = this.card.suit.toUpperCase();
    return suit === 'H' || suit === 'D';
  }

  get suitColor(): string {
    return this.isRed ? '#e74c3c' : '#2c3e50';
  }

  get displayValue(): string {
    return this.valueMap[this.card.value] || this.card.value;
  }

  get isFaceCard(): boolean {
    return ['J', 'Q', 'K'].includes(this.card.value);
  }

  get isAce(): boolean {
    return this.card.value === 'A';
  }

  getSuitSymbol(): string {
    return this.suitSymbols[this.card.suit] || this.card.suit;
  }

  getSuitCount(): number[] {
    const value = this.card.value;
    if (value === 'A') return [1];
    if (value === '2') return [1, 2];
    if (value === '3') return [1, 2, 3];
    if (value === '4') return [1, 2, 3, 4];
    if (value === '5') return [1, 2, 3, 4, 5];
    if (value === '6') return [1, 2, 3, 4, 5, 6];
    if (value === '7') return [1, 2, 3, 4, 5, 6, 7];
    if (value === '8') return [1, 2, 3, 4, 5, 6, 7, 8];
    if (value === '9') return [1, 2, 3, 4, 5, 6, 7, 8, 9];
    if (value === '10') return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    return [];
  }

  getCardBackground(): string {
    if (this.isFaceCard) {
      const suit = this.card.suit.toLowerCase();
      const value = this.card.value.toLowerCase();
      return `url('/assets/cards/${value}${suit}.png')`;
    }
    return '';
  }
}