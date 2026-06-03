import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-loader',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="loader-container">
      <div class="spinner"></div>
      <p>Chargement…</p>
    </div>
  `,
  styles: [`
    .loader-container { display: flex; flex-direction: column; align-items: center; padding: 2rem; gap: 1rem; }
    .spinner { width: 48px; height: 48px; border: 5px solid #e0f7ea; border-top-color: #00b0ff; border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    p { color: #97ce4c; font-weight: 600; }
  `]
})
export class LoaderComponent {}
