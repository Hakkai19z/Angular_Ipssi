import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="not-found">
      <h1>404</h1>
      <p>Cette page n'existe pas dans l'univers Rick & Morty…</p>
      <a routerLink="/dashboard">← Retour à l'accueil</a>
    </div>
  `,
  styles: [`
    .not-found { text-align: center; padding: 5rem 2rem; }
    h1 { font-size: 6rem; color: #97ce4c; margin: 0; }
    p { color: #e0e0e0; font-size: 1.2rem; margin: 1rem 0 2rem; }
    a { color: #00b0ff; text-decoration: none; font-size: 1rem; }
    a:hover { text-decoration: underline; }
  `]
})
export class NotFoundComponent {}
