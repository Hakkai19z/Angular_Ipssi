import { Component, ChangeDetectionStrategy, output, OnInit, OnDestroy } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, Subscription } from 'rxjs';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="search-bar">
      <input [formControl]="ctrl" type="text" placeholder="🔍 Rechercher un personnage…" />
    </div>
  `,
  styles: [`
    .search-bar { width: 100%; }
    input { width: 100%; padding: .75rem 1rem; border-radius: 8px; border: 2px solid #97ce4c; background: #1a1a2e; color: #fff; font-size: 1rem; box-sizing: border-box; outline: none; }
    input::placeholder { color: #888; }
    input:focus { border-color: #00b0ff; }
  `]
})
export class SearchBarComponent implements OnInit, OnDestroy {
  searchChange = output<string>();
  ctrl = new FormControl('', { nonNullable: true });
  private sub!: Subscription;

  ngOnInit(): void {
    this.sub = this.ctrl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(v => this.searchChange.emit(v));
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }
}
