import { Component, ChangeDetectionStrategy, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, of, Subscription } from 'rxjs';
import { Location } from '../../models/location.model';
import { LocationService } from '../../services/location.service';
import { PaginatorComponent } from '../../components/paginator/paginator.component';
import { LoaderComponent } from '../../components/loader/loader.component';
import { ErrorMessageComponent } from '../../components/error-message/error-message.component';
import { TruncatePipe } from '../../pipes/truncate.pipe';

@Component({
  selector: 'app-locations-list',
  standalone: true,
  imports: [RouterLink, PaginatorComponent, LoaderComponent, ErrorMessageComponent, TruncatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <h1>🌍 Lieux</h1>
      @if (loading()) {
        <app-loader />
      } @else if (error()) {
        <app-error-message [message]="error()!" (retry)="load()" />
      } @else {
        <div class="grid">
          @for (loc of locations(); track loc.id) {
            <a [routerLink]="['/locations', loc.id]" class="card">
              <h3>{{ loc.name | truncate:30 }}</h3>
              <p>🗺️ {{ loc.type || 'Type inconnu' }}</p>
              <p>🌀 {{ loc.dimension || 'Dimension inconnue' }}</p>
              <span class="residents">👥 {{ loc.residents.length }} résidents</span>
            </a>
          }
        </div>
        <app-paginator [currentPage]="page()" [totalPages]="totalPages()" (prev)="goPage(page()-1)" (next)="goPage(page()+1)" />
      }
    </div>
  `,
  styles: [`
    .page { max-width: 1200px; margin: 0 auto; padding: 1.5rem; }
    h1 { color: #97ce4c; margin-bottom: 1.5rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 1.5rem; }
    .card { background: #1a1a2e; border: 1px solid #2a2a4a; border-radius: 12px; padding: 1.5rem; text-decoration: none; color: inherit; display: flex; flex-direction: column; gap: .5rem; transition: transform .2s, border-color .2s; }
    .card:hover { transform: translateY(-4px); border-color: #97ce4c; }
    h3 { color: #97ce4c; margin: 0; font-size: 1.05rem; }
    p { margin: 0; color: #b0b0b0; font-size: .9rem; }
    .residents { color: #00b0ff; font-size: .85rem; margin-top: auto; padding-top: .5rem; }
  `]
})
export class LocationsListComponent implements OnInit, OnDestroy {
  private service = inject(LocationService);
  locations = signal<Location[]>([]);
  page = signal(1);
  totalPages = signal(1);
  loading = signal(false);
  error = signal<string | null>(null);
  private sub!: Subscription;

  ngOnInit(): void { this.load(); }
  ngOnDestroy(): void { this.sub?.unsubscribe(); }

  goPage(p: number): void { this.page.set(p); this.load(); }
  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.sub?.unsubscribe();
    this.sub = this.service.getAll(this.page())
      .pipe(catchError(() => { this.error.set('Erreur de chargement.'); this.loading.set(false); return of(null); }))
      .subscribe(res => {
        if (res) { this.locations.set(res.results); this.totalPages.set(res.info.pages); }
        this.loading.set(false);
      });
  }
}
