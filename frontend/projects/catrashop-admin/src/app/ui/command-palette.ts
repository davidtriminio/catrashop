import { Component, ElementRef, computed, effect, inject, input, output, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { I18n } from '@cs/i18n/i18n';
import type { NavItem } from '../admin-permissions';
import { Icon } from './icon';

/** ⌘K / Ctrl+K jump menu: filters the sections the signed-in user can open and navigates on Enter or click. */
@Component({
  selector: 'app-command-palette',
  imports: [Icon, TranslocoPipe],
  template: `
    <div class="overlay top" (click)="closed.emit()" (keydown.escape)="closed.emit()" role="presentation">
      <div class="palette" role="dialog" aria-modal="true" [attr.aria-label]="'admin.shell.searchLabel' | transloco" (click)="$event.stopPropagation()">
        <label class="pfield">
          <cs-icon name="search" [size]="18" />
          <input #q type="text" autocomplete="off" spellcheck="false" [placeholder]="'admin.shell.searchPlaceholder' | transloco"
                 [value]="query()" (input)="onInput($any($event.target).value)"
                 (keydown.arrowDown)="move(1); $event.preventDefault()" (keydown.arrowUp)="move(-1); $event.preventDefault()"
                 (keydown.enter)="go(results()[active()])" />
          <kbd>Esc</kbd>
        </label>
        <ul role="listbox">
          @for (item of results(); track item.path; let i = $index) {
            <li role="option" [attr.aria-selected]="i === active()" [class.active]="i === active()"
                (mouseenter)="active.set(i)" (click)="go(item)">
              <cs-icon [name]="item.icon" [size]="18" />
              <span>{{ item.labelKey | transloco }}</span>
              <cs-icon class="go" name="next" [size]="16" />
            </li>
          } @empty { <li class="none">{{ 'admin.shell.searchEmpty' | transloco }}</li> }
        </ul>
      </div>
    </div>
  `,
  styles: [`
    .overlay.top { align-items: start; padding-top: 14vh; }
    .palette { width: min(560px, 100%); background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-raised); overflow: hidden; }
    .pfield { display: flex; align-items: center; gap: var(--space-3); padding: 0 var(--space-4); border-bottom: 1px solid var(--border); color: var(--muted); }
    .pfield input { flex: 1; min-width: 0; height: 52px; padding: 0; border: 0; outline: 0; box-shadow: none; background: transparent; color: var(--text); font: inherit; font-size: 1rem; }
    kbd { font: inherit; font-size: 0.7rem; padding: 2px 6px; border: 1px solid var(--border); border-radius: 6px; color: var(--muted); }
    ul { list-style: none; margin: 0; padding: var(--space-2); max-height: 50vh; overflow-y: auto; }
    li { display: flex; align-items: center; gap: var(--space-3); padding: 0.6rem var(--space-3); border-radius: var(--radius-sm); cursor: pointer; color: var(--text); }
    li span { flex: 1; font-weight: 500; }
    li.active { background: var(--accent); color: var(--accent-ink); }
    li .go { opacity: 0; }
    li.active .go { opacity: 1; }
    li.none { color: var(--muted); cursor: default; }
  `],
})
export class CommandPalette {
  readonly items = input.required<NavItem[]>();
  readonly closed = output<void>();

  private readonly router = inject(Router);
  private readonly i18n = inject(I18n);
  private readonly box = viewChild.required<ElementRef<HTMLInputElement>>('q');

  readonly query = signal('');
  readonly active = signal(0);
  readonly results = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.items().filter((i) => !q || this.i18n.t(i.labelKey).toLowerCase().includes(q));
  });

  constructor() { effect(() => this.box().nativeElement.focus()); }

  onInput(value: string): void { this.query.set(value); this.active.set(0); }

  move(step: number): void {
    const n = this.results().length;
    if (n) this.active.set((this.active() + step + n) % n);
  }

  go(item?: NavItem): void {
    if (!item) return;
    this.closed.emit();
    void this.router.navigateByUrl(item.path);
  }
}
