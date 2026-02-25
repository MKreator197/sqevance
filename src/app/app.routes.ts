import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { LobbyComponent } from './components/lobby/lobby.component';
import { TeamSelectionComponent } from './components/team-selection/team-selection.component';
import { GameBoardComponent } from './components/game-board/game-board.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'lobby', component: LobbyComponent },
  { path: 'team-selection', component: TeamSelectionComponent },
  { path: 'game', component: GameBoardComponent },
  { path: '**', redirectTo: '' }
];