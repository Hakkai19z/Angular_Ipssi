import { Component, ChangeDetectionStrategy, inject, OnInit, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Observable, map } from 'rxjs';
import { Episode } from '../../models/episode.model';
import { Character } from '../../models/character.model';
import { EpisodeService } from '../../services/episode.service';
import { CharacterService } from '../../services/character.service';
import { FavorisService } from '../../services/favoris.service';
import { CharacterCardComponent } from '../../components/character-card/character-card.component';
import { LoaderComponent } from '../../components/loader/loader.component';
import { ErrorMessageComponent } from '../../components/error-message/error-message.component';

@Component({
  selector: 'app-episode-detail',
  standalone: true,
  imports: [RouterLink, CharacterCardComponent, LoaderComponent, ErrorMessageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      @if (loading()) {
        <app-loader />
      } @else if (error()) {
        <app-error-message [message]="error()!" (retry)="load()" />
      } @else if (episode()) {
        <a routerLink="/episodes" class="back">← Retour aux épisodes</a>
        <div class="header">
          <span class="code">{{ episode()!.episode }}</span>
          <h1>{{ episode()!.name }}</h1>
          <p class="date">📅 {{ episode()!.air_date }}</p>
        </div>

        <section>
          <h2>👤 Personnages ({{ characters().length }})</h2>
          @if (loadingChars()) {
            <app-loader />
          } @else {
            <div class="grid">
              @for (c of characters(); track c.id) {
                <app-character-card [character]="c" (toggleFavori)="favorisService.toggle($event)" />
              } @empty {
                <p class="empty">Aucun personnage listé.</p>
              }
            </div>
          }
        </section>
      }
    </div>
  `,
  styles: [`
    .page { max-width: 1200px; margin: 0 auto; padding: 1.5rem; }
    .back { color: #00b0ff; text-decoration: none; font-size: .9rem; }
    .back:hover { text-decoration: underline; }
    .header { margin: 1rem 0 2rem; }
    .code { color: #00b0ff; font-size: 1rem; font-weight: 700; }
    h1 { color: #97ce4c; font-size: 2rem; margin: .5rem 0; }
    .date { color: #b0b0b0; margin: 0; }
    h2 { color: #97ce4c; margin-bottom: 1rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1.5rem; }
    .empty { color: #888; padding: 2rem; }
  `]
})
export class EpisodeDetailComponent implements OnInit {
  id = input.required<string>();
  private episodeService = inject(EpisodeService);
  private characterService = inject(CharacterService);
  favorisService = inject(FavorisService);

  episode = signal<Episode | null>(null);
  characters = signal<Character[]>([]);
  loading = signal(true);
  loadingChars = signal(false);
  error = signal<string | null>(null);

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.episodeService.getById(+this.id()).subscribe({
      next: (ep) => {
        this.episode.set(ep);
        this.loading.set(false);
        this.loadCharacters(ep.characters);
      },
      error: () => { this.error.set('Épisode introuvable.'); this.loading.set(false); }
    });
  }

  private loadCharacters(urls: string[]): void {
    if (!urls.length) return;
    const ids = urls.slice(0, 20).map(u => +u.split('/').pop()!).filter(id => !isNaN(id));
    if (!ids.length) return;
    this.loadingChars.set(true);
    const obs$: Observable<Character[]> = ids.length === 1
      ? this.characterService.getById(ids[0]).pipe(map(c => [c]))
      : this.characterService.getMany(ids);
    obs$.subscribe({
      next: (data: Character[]) => {
        this.characters.set(data);
        this.loadingChars.set(false);
      },
      error: () => this.loadingChars.set(false)
    });
  }
}
