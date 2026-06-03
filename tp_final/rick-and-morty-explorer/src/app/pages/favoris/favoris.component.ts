import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavorisService } from '../../services/favoris.service';
import { CharacterCardComponent } from '../../components/character-card/character-card.component';
import { Character } from '../../models/character.model';

@Component({
  selector: 'app-favoris',
  standalone: true,
  imports: [RouterLink, CharacterCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <h1>⭐ Mes Favoris ({{ favorisService.nombre() }})</h1>
      @if (favorisService.nombre() === 0) {
        <div class="empty">
          <p>Vous n'avez pas encore de favoris.</p>
          <a routerLink="/characters">→ Parcourir les personnages</a>
        </div>
      } @else {
        <div class="grid">
          @for (c of favorisService.favoris(); track c.id) {
            <app-character-card [character]="c" (toggleFavori)="onToggle($event)" />
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page { max-width: 1200px; margin: 0 auto; padding: 1.5rem; }
    h1 { color: #97ce4c; margin-bottom: 1.5rem; }
    .empty { text-align: center; padding: 4rem 2rem; color: #888; }
    .empty p { font-size: 1.1rem; margin-bottom: 1rem; }
    .empty a { color: #00b0ff; text-decoration: none; font-size: 1rem; }
    .empty a:hover { text-decoration: underline; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1.5rem; }
  `]
})
export class FavorisComponent {
  favorisService = inject(FavorisService);
  onToggle(c: Character): void { this.favorisService.toggle(c); }
}
