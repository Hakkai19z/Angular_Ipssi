import {
  Component, ChangeDetectionStrategy, inject, OnInit, OnDestroy, signal
} from '@angular/core';
import {
  Subject, switchMap, debounceTime, distinctUntilChanged, catchError, of,
  combineLatest, BehaviorSubject, startWith, Subscription
} from 'rxjs';
import { Character } from '../../models/character.model';
import { CharacterService } from '../../services/character.service';
import { FavorisService } from '../../services/favoris.service';
import { CharacterCardComponent } from '../../components/character-card/character-card.component';
import { SearchBarComponent } from '../../components/search-bar/search-bar.component';
import { PaginatorComponent } from '../../components/paginator/paginator.component';
import { LoaderComponent } from '../../components/loader/loader.component';
import { ErrorMessageComponent } from '../../components/error-message/error-message.component';

@Component({
  selector: 'app-characters-list',
  standalone: true,
  imports: [CharacterCardComponent, SearchBarComponent, PaginatorComponent, LoaderComponent, ErrorMessageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <h1>👤 Personnages</h1>
      <div class="filters">
        <app-search-bar (searchChange)="onSearch($event)" />
        <select (change)="onStatus($event)" class="status-select">
          <option value="">Tous les statuts</option>
          <option value="alive">🟢 Vivant</option>
          <option value="dead">🔴 Mort</option>
          <option value="unknown">⚪ Inconnu</option>
        </select>
      </div>

      @if (loading()) {
        <app-loader />
      } @else if (error()) {
        <app-error-message [message]="error()!" (retry)="retry()" />
      } @else {
        <div class="grid">
          @for (c of characters(); track c.id) {
            <app-character-card [character]="c" (toggleFavori)="onToggle($event)" />
          } @empty {
            <p class="empty">Aucun personnage trouvé.</p>
          }
        </div>
        <app-paginator [currentPage]="page()" [totalPages]="totalPages()" (prev)="goPage(page() - 1)" (next)="goPage(page() + 1)" />
      }
    </div>
  `,
  styles: [`
    .page { max-width: 1200px; margin: 0 auto; padding: 1.5rem; }
    h1 { color: #97ce4c; margin-bottom: 1.5rem; }
    .filters { display: flex; gap: 1rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
    .filters app-search-bar { flex: 1; min-width: 200px; }
    .status-select { padding: .75rem 1rem; border-radius: 8px; border: 2px solid #97ce4c; background: #1a1a2e; color: #fff; font-size: 1rem; cursor: pointer; outline: none; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1.5rem; }
    .empty { color: #888; text-align: center; grid-column: 1/-1; padding: 3rem; }
  `]
})
export class CharactersListComponent implements OnInit, OnDestroy {
  private service = inject(CharacterService);
  private favorisService = inject(FavorisService);

  characters = signal<Character[]>([]);
  page = signal(1);
  totalPages = signal(1);
  loading = signal(false);
  error = signal<string | null>(null);

  private search$ = new BehaviorSubject<string>('');
  private status$ = new BehaviorSubject<string>('');
  private page$ = new BehaviorSubject<number>(1);
  private sub!: Subscription;

  ngOnInit(): void {
    this.sub = combineLatest([
      this.search$.pipe(debounceTime(300), distinctUntilChanged()),
      this.status$.pipe(distinctUntilChanged()),
      this.page$
    ]).pipe(
      switchMap(([name, status, page]) => {
        this.loading.set(true);
        this.error.set(null);
        return this.service.getAll(page, name || undefined, status || undefined).pipe(
          catchError(err => {
            this.error.set(err.error?.error ?? 'Aucun résultat trouvé.');
            this.loading.set(false);
            return of(null);
          })
        );
      })
    ).subscribe(res => {
      if (res) {
        this.characters.set(res.results);
        this.totalPages.set(res.info.pages);
        this.page.set(this.page$.value);
      }
      this.loading.set(false);
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  onSearch(term: string): void {
    this.page$.next(1);
    this.search$.next(term);
  }

  onStatus(e: Event): void {
    this.page$.next(1);
    this.status$.next((e.target as HTMLSelectElement).value);
  }

  goPage(p: number): void {
    this.page$.next(p);
  }

  retry(): void {
    this.page$.next(this.page$.value);
  }

  onToggle(c: Character): void {
    this.favorisService.toggle(c);
  }
}
