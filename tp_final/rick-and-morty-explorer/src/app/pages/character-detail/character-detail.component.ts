import { Component, ChangeDetectionStrategy, inject, OnInit, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Observable, map } from 'rxjs';
import { Character } from '../../models/character.model';
import { Episode } from '../../models/episode.model';
import { CharacterService } from '../../services/character.service';
import { EpisodeService } from '../../services/episode.service';
import { FavorisService } from '../../services/favoris.service';
import { LoaderComponent } from '../../components/loader/loader.component';
import { ErrorMessageComponent } from '../../components/error-message/error-message.component';
import { StatusPipe } from '../../pipes/status.pipe';

@Component({
  selector: 'app-character-detail',
  standalone: true,
  imports: [RouterLink, LoaderComponent, ErrorMessageComponent, StatusPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      @if (loading()) {
        <app-loader />
      } @else if (error()) {
        <app-error-message [message]="error()!" (retry)="load()" />
      } @else if (character()) {
        <div class="detail">
          <div class="header">
            <img [src]="character()!.image" [alt]="character()!.name" />
            <div class="info">
              <h1>{{ character()!.name }}</h1>
              <p class="status">{{ character()!.status | status }}</p>
              <table class="props">
                <tr><th>Espèce</th><td>{{ character()!.species }}</td></tr>
                <tr><th>Genre</th><td>{{ character()!.gender }}</td></tr>
                @if (character()!.type) {
                  <tr><th>Type</th><td>{{ character()!.type }}</td></tr>
                }
                <tr>
                  <th>Origine</th>
                  <td>
                    @if (originId()) {
                      <a [routerLink]="['/locations', originId()]">{{ character()!.origin.name }}</a>
                    } @else {
                      {{ character()!.origin.name }}
                    }
                  </td>
                </tr>
                <tr>
                  <th>Lieu actuel</th>
                  <td>
                    @if (locationId()) {
                      <a [routerLink]="['/locations', locationId()]">{{ character()!.location.name }}</a>
                    } @else {
                      {{ character()!.location.name }}
                    }
                  </td>
                </tr>
              </table>
              <button class="fav-btn" (click)="toggleFav()">
                {{ favorisService.isFavori(character()!.id) ? '⭐ Retirer des favoris' : '☆ Ajouter aux favoris' }}
              </button>
            </div>
          </div>

          <section class="episodes-section">
            <h2>📺 Épisodes ({{ episodes().length }})</h2>
            @if (loadingEps()) {
              <app-loader />
            } @else {
              <div class="episodes-grid">
                @for (ep of episodes(); track ep.id) {
                  <a [routerLink]="['/episodes', ep.id]" class="ep-card">
                    <span class="ep-code">{{ ep.episode }}</span>
                    <span class="ep-name">{{ ep.name }}</span>
                  </a>
                }
              </div>
            }
          </section>
        </div>
      }
    </div>
  `,
  styles: [`
    .page { max-width: 1000px; margin: 0 auto; padding: 1.5rem; }
    .header { display: flex; gap: 2rem; flex-wrap: wrap; }
    img { width: 260px; height: 260px; object-fit: cover; border-radius: 12px; flex-shrink: 0; }
    .info { flex: 1; min-width: 200px; }
    h1 { color: #97ce4c; font-size: 2rem; margin: 0 0 .5rem; }
    .status { font-size: 1.1rem; margin: 0 0 1rem; }
    .props { border-collapse: collapse; width: 100%; margin-bottom: 1rem; }
    .props th, .props td { padding: .5rem .75rem; text-align: left; border-bottom: 1px solid #2a2a4a; }
    .props th { color: #97ce4c; width: 120px; font-weight: 600; }
    .props td { color: #e0e0e0; }
    .props a { color: #00b0ff; text-decoration: none; }
    .props a:hover { text-decoration: underline; }
    .fav-btn { background: #97ce4c; color: #1a1a2e; border: none; padding: .6rem 1.5rem; border-radius: 8px; cursor: pointer; font-size: 1rem; font-weight: 600; margin-top: .5rem; transition: background .2s; }
    .fav-btn:hover { background: #7ab82e; }
    .episodes-section { margin-top: 2rem; }
    .episodes-section h2 { color: #97ce4c; margin-bottom: 1rem; }
    .episodes-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: .75rem; }
    .ep-card { background: #1a1a2e; border: 1px solid #2a2a4a; border-radius: 8px; padding: .75rem 1rem; text-decoration: none; color: inherit; display: flex; flex-direction: column; gap: .25rem; transition: border-color .2s; }
    .ep-card:hover { border-color: #97ce4c; }
    .ep-code { color: #00b0ff; font-size: .85rem; font-weight: 600; }
    .ep-name { color: #e0e0e0; font-size: .9rem; }
  `]
})
export class CharacterDetailComponent implements OnInit {
  id = input.required<string>();

  private characterService = inject(CharacterService);
  private episodeService = inject(EpisodeService);
  favorisService = inject(FavorisService);

  character = signal<Character | null>(null);
  episodes = signal<Episode[]>([]);
  loading = signal(true);
  loadingEps = signal(false);
  error = signal<string | null>(null);
  originId = signal<number | null>(null);
  locationId = signal<number | null>(null);

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.characterService.getById(+this.id()).subscribe({
      next: (c) => {
        this.character.set(c);
        this.loading.set(false);
        this.extractLocationIds(c);
        this.loadEpisodes(c.episode);
      },
      error: () => {
        this.error.set('Personnage introuvable.');
        this.loading.set(false);
      }
    });
  }

  private extractLocationIds(c: Character): void {
    const originId = c.origin.url ? +c.origin.url.split('/').pop()! : null;
    const locationId = c.location.url ? +c.location.url.split('/').pop()! : null;
    this.originId.set(isNaN(originId!) ? null : originId);
    this.locationId.set(isNaN(locationId!) ? null : locationId);
  }

  private loadEpisodes(urls: string[]): void {
    if (!urls.length) return;
    const ids = urls.map(u => +u.split('/').pop()!).filter(id => !isNaN(id));
    if (!ids.length) return;
    this.loadingEps.set(true);
    const obs$: Observable<Episode[]> = ids.length === 1
      ? this.episodeService.getById(ids[0]).pipe(map(ep => [ep]))
      : this.episodeService.getMany(ids);
    obs$.subscribe({
      next: (data: Episode[]) => {
        this.episodes.set(data);
        this.loadingEps.set(false);
      },
      error: () => this.loadingEps.set(false)
    });
  }

  toggleFav(): void {
    const c = this.character();
    if (c) this.favorisService.toggle(c);
  }
}
