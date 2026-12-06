import { Component, inject, signal } from '@angular/core';
import { BusyButton } from '@cs/ui/busy-button';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthStore } from '@cs/auth/auth.store';
import { TranslocoPipe } from '@jsverse/transloco';
import { I18n } from '@cs/i18n/i18n';
import { PasswordInput } from '@cs/ui/password-input';
import { Icon } from '../ui/icon';

@Component({
  selector: 'app-admin-login',
  imports: [ReactiveFormsModule, PasswordInput, Icon, TranslocoPipe, BusyButton],
  template: `
    <div class="split">
      <aside class="hero" aria-hidden="true">
        <span class="big-c">C</span>
        <div class="mark">
          <span class="logo">C</span>
          <span class="nm">Catrashop <small>Admin</small></span>
        </div>
        <div class="pitch">
          <h2>{{ 'admin.login.pitch' | transloco }}</h2>
          <ul>
            <li><cs-icon name="bag" [size]="18" /> {{ 'admin.login.p1' | transloco }}</li>
            <li><cs-icon name="card" [size]="18" /> {{ 'admin.login.p2' | transloco }}</li>
            <li><cs-icon name="warehouse" [size]="18" /> {{ 'admin.login.p3' | transloco }}</li>
          </ul>
        </div>
        <small class="foot">{{ 'admin.login.staffOnly' | transloco }}</small>
      </aside>

      <main class="panel">
        <div class="box">
          <h1>{{ 'admin.login.title' | transloco }}</h1>
          <p class="muted">{{ 'admin.login.sub' | transloco }}</p>
          @if (error()) { <div class="alert error">{{ error() }}</div> }
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="field"><label for="email">{{ 'admin.login.email' | transloco }}</label><input id="email" class="input" type="email" autocomplete="username" formControlName="email" /></div>
            <div class="field"><label for="password">{{ 'admin.login.password' | transloco }}</label><cs-password-input inputId="password" autocomplete="current-password" formControlName="password" /></div>
            <button class="btn block" type="submit" [csBusy]="busy()" [disabled]="form.invalid || busy()">{{ 'admin.login.title' | transloco }}<cs-icon name="arrow" [size]="16" /></button>
          </form>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .split { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); min-height: 100vh; }
    .hero {
      position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; gap: var(--space-6);
      padding: var(--space-7); color: #fff; background: var(--sidebar-bg);
    }
    .big-c {
      position: absolute; right: -40px; bottom: -90px; font-size: 520px; line-height: 1; font-weight: 800; letter-spacing: -0.06em;
      color: transparent; -webkit-text-stroke: 2px rgba(255, 255, 255, 0.22); user-select: none; pointer-events: none;
    }
    .mark, .pitch, .foot { position: relative; }
    .mark { display: flex; align-items: center; gap: var(--space-3); }
    .logo { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 10px; background: #fff; color: #003399; font-weight: 800; font-size: 1.3rem; letter-spacing: -0.04em; }
    .nm { font-weight: 700; font-size: 1.2rem; letter-spacing: -0.01em; display: flex; flex-direction: column; line-height: 1.1; }
    .nm small { font-size: 0.75rem; font-weight: 500; color: var(--sidebar-muted); margin-top: 2px; }
    .pitch h2 { color: #fff; font-size: clamp(2.2rem, 3.4vw, 3.2rem); line-height: 1.05; letter-spacing: -0.035em; max-width: 13ch; margin-bottom: var(--space-5); }
    .pitch ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }
    .pitch li { display: flex; align-items: center; gap: var(--space-3); color: var(--sidebar-text); }
    .foot { color: var(--sidebar-muted); font-size: 0.8rem; }
    .panel { display: grid; place-items: center; padding: var(--space-6) var(--space-4); background: var(--bg); }
    .box { width: 100%; max-width: 400px; }
    h1 { font-size: 1.9rem; letter-spacing: -0.03em; margin-bottom: var(--space-1); }
    .muted { margin-bottom: var(--space-5); }
    .btn.block { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); padding: 0.85rem 1.1rem; margin-top: var(--space-2); }
    @media (max-width: 860px) {
      .split { grid-template-columns: 1fr; }
      .hero { padding: var(--space-5) var(--space-4); gap: var(--space-4); }
      .big-c { font-size: 260px; bottom: -60px; }
      .pitch, .foot { display: none; }
    }
  `],
})
export class AdminLogin {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly i18n = inject(I18n);

  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  submit(): void {
    if (this.form.invalid) return;
    this.busy.set(true);
    this.error.set(null);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('returnUrl') ?? '/dashboard'),
      error: (err) => { this.error.set(this.i18n.problem(err, 'admin.login.invalid')); this.busy.set(false); },
    });
  }
}
