import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';

@Component({
  selector: 'app-error-message',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="error-box">
      <p>⚠️ {{ message() }}</p>
      <button (click)="retry.emit()">🔄 Réessayer</button>
    </div>
  `,
  styles: [`
    .error-box { background: #ffeaea; border: 1px solid #f44336; border-radius: 8px; padding: 1.5rem; text-align: center; }
    p { color: #c62828; margin-bottom: 1rem; font-weight: 500; }
    button { background: #f44336; color: white; border: none; padding: .5rem 1.5rem; border-radius: 6px; cursor: pointer; font-size: .9rem; }
    button:hover { background: #b71c1c; }
  `]
})
export class ErrorMessageComponent {
  message = input.required<string>();
  retry = output<void>();
}
