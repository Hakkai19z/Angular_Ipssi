import { Injectable, inject, signal, computed } from '@angular/core';
import { Character } from '../models/character.model';
import { StorageService } from './storage.service';

const STORAGE_KEY = 'rm_favoris';

@Injectable({ providedIn: 'root' })
export class FavorisService {
  private storage = inject(StorageService);

  favoris = signal<Character[]>(this.storage.get<Character[]>(STORAGE_KEY) ?? []);
  nombre = computed(() => this.favoris().length);
  repartitionStatut = computed(() => {
    const counts: Record<string, number> = { Alive: 0, Dead: 0, unknown: 0 };
    for (const c of this.favoris()) {
      const key = c.status in counts ? c.status : 'unknown';
      counts[key]++;
    }
    return counts;
  });

  toggle(c: Character): void {
    const current = this.favoris();
    const exists = current.some(f => f.id === c.id);
    const next = exists ? current.filter(f => f.id !== c.id) : [...current, c];
    this.favoris.set(next);
    this.storage.set(STORAGE_KEY, next);
  }

  isFavori(id: number): boolean {
    return this.favoris().some(f => f.id === id);
  }
}
