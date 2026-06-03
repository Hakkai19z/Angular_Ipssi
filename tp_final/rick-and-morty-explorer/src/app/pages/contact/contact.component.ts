import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { inject } from '@angular/core';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <h1>✉️ Contact</h1>

      @if (submitted()) {
        <div class="success">
          <p>✅ Message envoyé avec succès ! Merci pour votre message.</p>
          <button (click)="reset()">Nouveau message</button>
        </div>
      } @else {
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="form">
          <div class="field">
            <label for="nom">Nom</label>
            <input id="nom" formControlName="nom" type="text" placeholder="Votre nom" />
            @if (form.get('nom')!.invalid && form.get('nom')!.touched) {
              <div class="errors">
                @if (form.get('nom')!.errors?.['required']) {
                  <span>Le nom est requis.</span>
                }
                @if (form.get('nom')!.errors?.['minlength']) {
                  <span>Le nom doit contenir au moins 3 caractères.</span>
                }
              </div>
            }
          </div>

          <div class="field">
            <label for="email">Email</label>
            <input id="email" formControlName="email" type="email" placeholder="votre@email.com" />
            @if (form.get('email')!.invalid && form.get('email')!.touched) {
              <div class="errors">
                @if (form.get('email')!.errors?.['required']) {
                  <span>L'email est requis.</span>
                }
                @if (form.get('email')!.errors?.['email']) {
                  <span>Adresse email invalide.</span>
                }
              </div>
            }
          </div>

          <div class="field">
            <label for="message">Message</label>
            <textarea id="message" formControlName="message" rows="5" placeholder="Votre message…"></textarea>
            @if (form.get('message')!.invalid && form.get('message')!.touched) {
              <div class="errors">
                @if (form.get('message')!.errors?.['required']) {
                  <span>Le message est requis.</span>
                }
                @if (form.get('message')!.errors?.['minlength']) {
                  <span>Le message doit contenir au moins 10 caractères.</span>
                }
              </div>
            }
          </div>

          <button type="submit" [disabled]="form.invalid" class="submit-btn">Envoyer ✉️</button>
        </form>
      }
    </div>
  `,
  styles: [`
    .page { max-width: 600px; margin: 0 auto; padding: 1.5rem; }
    h1 { color: #97ce4c; margin-bottom: 2rem; }
    .form { display: flex; flex-direction: column; gap: 1.5rem; }
    .field { display: flex; flex-direction: column; gap: .5rem; }
    label { color: #97ce4c; font-weight: 600; font-size: .95rem; }
    input, textarea { background: #1a1a2e; border: 2px solid #2a2a4a; border-radius: 8px; color: #fff; padding: .75rem 1rem; font-size: 1rem; outline: none; resize: vertical; transition: border-color .2s; }
    input:focus, textarea:focus { border-color: #97ce4c; }
    input.ng-invalid.ng-touched, textarea.ng-invalid.ng-touched { border-color: #f44336; }
    .errors { display: flex; flex-direction: column; gap: .25rem; }
    .errors span { color: #ef9a9a; font-size: .85rem; }
    .submit-btn { background: #97ce4c; color: #1a1a2e; border: none; padding: .85rem 2rem; border-radius: 8px; font-size: 1rem; font-weight: 700; cursor: pointer; transition: background .2s; align-self: flex-start; }
    .submit-btn:hover:not(:disabled) { background: #7ab82e; }
    .submit-btn:disabled { background: #555; color: #999; cursor: not-allowed; }
    .success { background: #1a2e1a; border: 1px solid #97ce4c; border-radius: 12px; padding: 2rem; text-align: center; }
    .success p { color: #97ce4c; font-size: 1.1rem; margin-bottom: 1rem; }
    .success button { background: #97ce4c; color: #1a1a2e; border: none; padding: .6rem 1.5rem; border-radius: 8px; cursor: pointer; font-weight: 600; }
  `]
})
export class ContactComponent {
  private fb = inject(FormBuilder);
  submitted = signal(false);

  form: FormGroup = this.fb.group({
    nom: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    message: ['', [Validators.required, Validators.minLength(10)]]
  });

  onSubmit(): void {
    if (this.form.valid) {
      this.submitted.set(true);
    } else {
      this.form.markAllAsTouched();
    }
  }

  reset(): void {
    this.form.reset();
    this.submitted.set(false);
  }
}
