import { Component, ChangeDetectionStrategy, inject, OnInit, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CharacterService } from '../../services/character.service';
import { LocationService } from '../../services/location.service';
import { EpisodeService } from '../../services/episode.service';
import { FavorisService } from '../../services/favoris.service';
import { LoaderComponent } from '../../components/loader/loader.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, LoaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dashboard">
      <div class="hero">
        <h1>🛸 Rick & Morty Explorer</h1>
        <p>Explorez l'univers infini de Rick & Morty</p>
      </div>

      @if (loading()) {
        <app-loader />
      } @else {
        <div class="stats-grid">
          <a routerLink="/characters" class="stat-card">
            <span class="icon">👤</span>
            <span class="count">{{ totalCharacters() }}</span>
            <span class="label">Personnages</span>
          </a>
          <a routerLink="/locations" class="stat-card">
            <span class="icon">🌍</span>
            <span class="count">{{ totalLocations() }}</span>
            <span class="label">Lieux</span>
          </a>
          <a routerLink="/episodes" class="stat-card">
            <span class="icon">📺</span>
            <span class="count">{{ totalEpisodes() }}</span>
            <span class="label">Épisodes</span>
          </a>
          <a routerLink="/favoris" class="stat-card favoris">
            <span class="icon">⭐</span>
            <span class="count">{{ favorisService.nombre() }}</span>
            <span class="label">Favoris</span>
          </a>
        </div>

        @if (favorisService.nombre() > 0) {
          <div class="favoris-section">
            <h2>Répartition des favoris par statut</h2>
            <div class="repartition">
              <div class="rep-item alive">
                <span>🟢 Vivants</span>
                <strong>{{ favorisService.repartitionStatut()['Alive'] }}</strong>
              </div>
              <div class="rep-item dead">
                <span>🔴 Morts</span>
                <strong>{{ favorisService.repartitionStatut()['Dead'] }}</strong>
              </div>
              <div class="rep-item unknown">
                <span>⚪ Inconnus</span>
                <strong>{{ favorisService.repartitionStatut()['unknown'] }}</strong>
              </div>
            </div>
          </div>
        }

        <div class="nav-cards">
          <a routerLink="/characters" class="nav-card">👤 Personnages</a>
          <a routerLink="/locations" class="nav-card">🌍 Lieux</a>
          <a routerLink="/episodes" class="nav-card">📺 Épisodes</a>
          <a routerLink="/favoris" class="nav-card">⭐ Favoris</a>
          <a routerLink="/contact" class="nav-card">✉️ Contact</a>
        </div>
      }
    </div>
  `,
  styles: [`
    .dashboard { max-width: 1000px; margin: 0 auto; }
    .hero { text-align: center; padding: 3rem 1rem 2rem; }
    .hero h1 { font-size: 2.5rem; color: #97ce4c; margin: 0 0 .5rem; }
    .hero p { color: #b0b0b0; font-size: 1.1rem; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1.5rem; padding: 0 1rem 2rem; }
    .stat-card { background: #1a1a2e; border: 1px solid #2a2a4a; border-radius: 12px; padding: 1.5rem; text-align: center; text-decoration: none; color: inherit; display: flex; flex-direction: column; gap: .5rem; transition: transform .2s, border-color .2s; }
    .stat-card:hover { transform: translateY(-4px); border-color: #97ce4c; }
    .stat-card.favoris { border-color: #ffd700; }
    .icon { font-size: 2.5rem; }
    .count { font-size: 2rem; font-weight: 700; color: #97ce4c; }
    .label { color: #b0b0b0; font-size: .9rem; }
    .favoris-section { padding: 0 1rem 2rem; }
    .favoris-section h2 { color: #97ce4c; margin-bottom: 1rem; }
    .repartition { display: flex; gap: 1rem; flex-wrap: wrap; }
    .rep-item { background: #1a1a2e; border: 1px solid #2a2a4a; border-radius: 8px; padding: 1rem 1.5rem; display: flex; gap: .75rem; align-items: center; }
    .rep-item strong { font-size: 1.5rem; color: #97ce4c; }
    .nav-cards { display: flex; flex-wrap: wrap; gap: 1rem; padding: 0 1rem 3rem; justify-content: center; }
    .nav-card { background: #2a2a4a; color: #e0e0e0; text-decoration: none; padding: .75rem 1.5rem; border-radius: 8px; font-size: 1rem; transition: background .2s; border: 1px solid #3a3a5a; }
    .nav-card:hover { background: #97ce4c; color: #1a1a2e; }
  `]
})
export class DashboardComponent implements OnInit {
  private characterService = inject(CharacterService);
  private locationService = inject(LocationService);
  private episodeService = inject(EpisodeService);
  favorisService = inject(FavorisService);

  loading = signal(true);
  totalCharacters = signal(0);
  totalLocations = signal(0);
  totalEpisodes = signal(0);

  ngOnInit(): void {
    forkJoin({
      chars: this.characterService.getAll(1),
      locs: this.locationService.getAll(1),
      eps: this.episodeService.getAll(1)
    }).subscribe({
      next: ({ chars, locs, eps }) => {
        this.totalCharacters.set(chars.info.count);
        this.totalLocations.set(locs.info.count);
        this.totalEpisodes.set(eps.info.count);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
