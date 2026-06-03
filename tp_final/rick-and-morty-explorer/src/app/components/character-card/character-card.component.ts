import { Component, ChangeDetectionStrategy, input, output, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Character } from '../../models/character.model';
import { FavorisService } from '../../services/favoris.service';
import { StatusPipe } from '../../pipes/status.pipe';

@Component({
  selector: 'app-character-card',
  standalone: true,
  imports: [RouterLink, StatusPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card">
      <a [routerLink]="['/characters', character().id]">
        <img [src]="character().image" [alt]="character().name" />
        <div class="info">
          <h3>{{ character().name }}</h3>
          <p class="status">{{ character().status | status }}</p>
          <p class="species">{{ character().species }}</p>
        </div>
      </a>
      <button class="fav-btn" (click)="toggleFavori.emit(character())" [class.active]="favorisService.isFavori(character().id)">
        {{ favorisService.isFavori(character().id) ? '⭐' : '☆' }}
      </button>
    </div>
  `,
  styles: [`
    .card { background: #1a1a2e; border: 1px solid #2a2a4a; border-radius: 12px; overflow: hidden; transition: transform .2s, box-shadow .2s; position: relative; }
    .card:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(151,206,76,.2); }
    a { text-decoration: none; color: inherit; display: flex; flex-direction: column; }
    img { width: 100%; aspect-ratio: 1; object-fit: cover; }
    .info { padding: .75rem 1rem; }
    h3 { margin: 0 0 .3rem; color: #97ce4c; font-size: 1rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .status { margin: 0; font-size: .85rem; color: #e0e0e0; }
    .species { margin: .2rem 0 0; font-size: .8rem; color: #888; }
    .fav-btn { position: absolute; top: .5rem; right: .5rem; background: rgba(0,0,0,.5); border: none; font-size: 1.3rem; cursor: pointer; border-radius: 50%; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; transition: transform .15s; }
    .fav-btn:hover { transform: scale(1.2); }
    .fav-btn.active { background: rgba(255,210,0,.2); }
  `]
})
export class CharacterCardComponent {
  character = input.required<Character>();
  toggleFavori = output<Character>();
  favorisService = inject(FavorisService);
}
