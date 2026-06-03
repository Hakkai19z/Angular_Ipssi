import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';

@Component({
  selector: 'app-paginator',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="paginator">
      <button [disabled]="currentPage() <= 1" (click)="prev.emit()">← Précédent</button>
      <span>Page {{ currentPage() }} / {{ totalPages() }}</span>
      <button [disabled]="currentPage() >= totalPages()" (click)="next.emit()">Suivant →</button>
    </div>
  `,
  styles: [`
    .paginator { display: flex; align-items: center; gap: 1rem; justify-content: center; margin: 1.5rem 0; }
    button { background: #97ce4c; color: #1a1a2e; border: none; padding: .5rem 1.2rem; border-radius: 6px; cursor: pointer; font-weight: 600; transition: background .2s; }
    button:disabled { background: #ccc; cursor: not-allowed; }
    button:not(:disabled):hover { background: #7ab82e; }
    span { color: #e0e0e0; font-size: .95rem; }
  `]
})
export class PaginatorComponent {
  currentPage = input.required<number>();
  totalPages = input.required<number>();
  prev = output<void>();
  next = output<void>();
}
