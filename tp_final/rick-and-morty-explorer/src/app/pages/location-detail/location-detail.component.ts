import { Component, ChangeDetectionStrategy, inject, OnInit, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Observable, map } from 'rxjs';
import { Location } from '../../models/location.model';
import { Character } from '../../models/character.model';
import { LocationService } from '../../services/location.service';
import { CharacterService } from '../../services/character.service';
import { FavorisService } from '../../services/favoris.service';
import { CharacterCardComponent } from '../../components/character-card/character-card.component';
import { LoaderComponent } from '../../components/loader/loader.component';
import { ErrorMessageComponent } from '../../components/error-message/error-message.component';

@Component({
  selector: 'app-location-detail',
  standalone: true,
  imports: [RouterLink, CharacterCardComponent, LoaderComponent, ErrorMessageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      @if (loading()) {
        <app-loader />
      } @else if (error()) {
        <app-error-message [message]="error()!" (retry)="load()" />
      } @else if (location()) {
        <div class="detail">
          <a routerLink="/locations" class="back">← Retour aux lieux</a>
          <h1>🌍 {{ location()!.name }}</h1>
          <div class="meta">
            <span>🗺️ {{ location()!.type || 'Type inconnu' }}</span>
            <span>🌀 {{ location()!.dimension || 'Dimension inconnue' }}</span>
          </div>

          <section>
            <h2>👥 Résidents ({{ residents().length }})</h2>
            @if (loadingResidents()) {
              <app-loader />
            } @else {
              <div class="grid">
                @for (c of residents(); track c.id) {
                  <app-character-card [character]="c" (toggleFavori)="favorisService.toggle($event)" />
                } @empty {
                  <p class="empty">Aucun résident connu.</p>
                }
              </div>
            }
          </section>
        </div>
      }
    </div>
  `,
  styles: [`
    .page { max-width: 1200px; margin: 0 auto; padding: 1.5rem; }
    .back { color: #00b0ff; text-decoration: none; font-size: .9rem; }
    .back:hover { text-decoration: underline; }
    h1 { color: #97ce4c; font-size: 2rem; margin: .5rem 0 .75rem; }
    .meta { display: flex; gap: 1.5rem; color: #b0b0b0; margin-bottom: 2rem; flex-wrap: wrap; }
    h2 { color: #97ce4c; margin-bottom: 1rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1.5rem; }
    .empty { color: #888; padding: 2rem; }
  `]
})
export class LocationDetailComponent implements OnInit {
  id = input.required<string>();
  private locationService = inject(LocationService);
  private characterService = inject(CharacterService);
  favorisService = inject(FavorisService);

  location = signal<Location | null>(null);
  residents = signal<Character[]>([]);
  loading = signal(true);
  loadingResidents = signal(false);
  error = signal<string | null>(null);

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.locationService.getById(+this.id()).subscribe({
      next: (loc) => {
        this.location.set(loc);
        this.loading.set(false);
        this.loadResidents(loc.residents);
      },
      error: () => { this.error.set('Lieu introuvable.'); this.loading.set(false); }
    });
  }

  private loadResidents(urls: string[]): void {
    if (!urls.length) return;
    const ids = urls.slice(0, 20).map(u => +u.split('/').pop()!).filter(id => !isNaN(id));
    if (!ids.length) return;
    this.loadingResidents.set(true);
    const obs$: Observable<Character[]> = ids.length === 1
      ? this.characterService.getById(ids[0]).pipe(map(c => [c]))
      : this.characterService.getMany(ids);
    obs$.subscribe({
      next: (data: Character[]) => {
        this.residents.set(data);
        this.loadingResidents.set(false);
      },
      error: () => this.loadingResidents.set(false)
    });
  }
}
