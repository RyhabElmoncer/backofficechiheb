import { Component } from '@angular/core';
import {AuthService} from "../../../core/services/AuthService";

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="dashboard">
      <h1>Bienvenue dans le Back Office</h1>
      <button (click)="logout()">Déconnexion</button>
    </div>
  `,
  styles: [`
    .dashboard {
      padding: 20px;
    }
    button {
      background: #ef4444;
      color: #fff;
      padding: 10px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
    }
  `]
})
export class DashboardComponent {
  constructor(private auth: AuthService) {}

  logout() {
    this.auth.logout();
  }
}
