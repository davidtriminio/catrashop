import { Component, OnInit, inject, signal } from '@angular/core';
import { BusyButton } from '@cs/ui/busy-button';
import { TableSkeleton } from '../ui/skeleton';
import { FormsModule } from '@angular/forms';
import { InventoryAdminApi } from '@cs/api/inventory-admin.api';
import { InventoryItem, Paged } from '@cs/api/models';
import { TranslocoPipe } from '@jsverse/transloco';
import { I18n } from '@cs/i18n/i18n';

@Component({
  selector: 'app-inventory-admin',
  imports: [FormsModule, TranslocoPipe, BusyButton, TableSkeleton],
  template: `
    <h1>{{ 'admin.nav.inventory' | transloco }}</h1>
    @if (error()) { <div class="alert error">{{ error() }}</div> }
    @if (message()) { <div class="alert success">{{ message() }}</div> }

    <section class="card adjust">
      <h2>{{ 'admin.inventory.adjustStock' | transloco }}</h2>
      <p class="muted">{{ 'admin.inventory.autoHint' | transloco }}</p>
      <div class="row">
        <div class="field" style="flex: 2"><label for="inv-sku">{{ 'admin.c.sku' | transloco }}</label>
          <select id="inv-sku" class="input" [(ngModel)]="opSku">
            <option value="" disabled>{{ 'admin.inventory.pickSku' | transloco }}</option>
            @for (i of result()?.items ?? []; track i.id) { <option [value]="i.sku">{{ i.sku }} · {{ i.onHand }}</option> }
          </select>
        </div>
        <div class="field" style="flex: 1"><label for="inv-qty">{{ 'admin.inventory.qty' | transloco }}</label><input id="inv-qty" class="input" type="number" min="-1000000" max="1000000" [(ngModel)]="opQty" /></div>
      </div>
      <div class="row">
        <button class="btn sm" [csBusy]="busy()" [disabled]="!opSku || busy()" (click)="receive()">{{ 'admin.inventory.receive' | transloco }}</button>
        <button class="btn secondary sm" [csBusy]="busy()" [disabled]="!opSku || busy()" (click)="adjust()">{{ 'admin.inventory.adjust' | transloco }}</button>
        <button class="btn secondary sm" [csBusy]="busy()" [disabled]="!opSku || busy()" (click)="setThreshold()">{{ 'admin.inventory.setThreshold' | transloco }}</button>
      </div>
    </section>

    <section class="card">
      <div class="head"><h2>{{ 'admin.inventory.levels' | transloco }}</h2><label class="chk"><input type="checkbox" [(ngModel)]="lowOnly" (change)="load()" /> {{ 'admin.inventory.lowOnly' | transloco }}</label></div>
      @if (result(); as r) {
        <table>
          <thead><tr><th>{{ 'admin.c.sku' | transloco }}</th><th>{{ 'admin.inventory.onHand' | transloco }}</th><th>{{ 'admin.inventory.reserved' | transloco }}</th><th>{{ 'admin.inventory.available' | transloco }}</th><th>{{ 'admin.inventory.threshold' | transloco }}</th><th></th></tr></thead>
          <tbody>
            @for (i of r.items; track i.id) {
              <tr [class.picked]="i.sku === opSku">
                <td><button type="button" class="sku-pick" (click)="pick(i.sku)" [title]="'admin.inventory.pickSku' | transloco">{{ i.sku }}</button></td><td>{{ i.onHand }}</td><td>{{ i.reserved }}</td><td>{{ i.available }}</td><td>{{ i.lowStockThreshold }}</td>
                <td>@if (i.isLowStock) { <span class="badge bad">{{ 'admin.inventory.low' | transloco }}</span> } @else { <span class="badge ok">{{ 'admin.inventory.ok' | transloco }}</span> }</td>
              </tr>
            } @empty { <tr><td colspan="6" class="muted">{{ 'admin.inventory.noItems' | transloco }}</td></tr> }
          </tbody>
        </table>
      } @else {
        <app-table-skeleton [rows]="6" [cols]="6" />
      }
    </section>
  `,
  styles: [`
    .adjust .muted { margin-bottom: var(--space-4); }
    .sku-pick { border: 0; background: none; padding: 0; font: inherit; font-weight: 600; color: var(--primary); cursor: pointer; }
    .sku-pick:hover { text-decoration: underline; }
    tr.picked { background: var(--accent); }
    .head { display: flex; justify-content: space-between; align-items: center; }
    .chk { font-size: 0.85rem; color: var(--muted); display: inline-flex; gap: 0.3rem; align-items: center; }
  `],
})
export class InventoryAdmin implements OnInit {
  private readonly api = inject(InventoryAdminApi);
  private readonly i18n = inject(I18n);

  opSku = ''; opQty = 0; lowOnly = false;

  readonly result = signal<Paged<InventoryItem> | null>(null);
  readonly error = signal<string | null>(null);
  readonly message = signal<string | null>(null);
  readonly busy = signal(false);

  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.list(this.lowOnly, 1, 100).subscribe({ next: (r) => this.result.set(r), error: (e) => this.error.set(this.i18n.problem(e)) });
  }
  private ok(m: string): void { this.message.set(m); this.error.set(null); this.busy.set(false); this.load(); }
  private fail(e: unknown): void { this.error.set(this.i18n.problem(e)); this.busy.set(false); }

  pick(sku: string): void { this.opSku = sku; document.getElementById('inv-sku')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  receive(): void {
    this.busy.set(true);
    this.api.receive(this.opSku.trim(), { quantity: Number(this.opQty), reason: this.i18n.t('admin.inventory.manualReceive') }).subscribe({ next: () => this.ok(this.i18n.t('admin.inventory.received')), error: (e) => this.fail(e) });
  }
  adjust(): void {
    this.busy.set(true);
    this.api.adjust(this.opSku.trim(), { delta: Number(this.opQty), reason: this.i18n.t('admin.inventory.manualAdjust') }).subscribe({ next: () => this.ok(this.i18n.t('admin.inventory.adjusted')), error: (e) => this.fail(e) });
  }
  setThreshold(): void {
    this.busy.set(true);
    this.api.setThreshold(this.opSku.trim(), { threshold: Number(this.opQty) }).subscribe({ next: () => this.ok(this.i18n.t('admin.inventory.thresholdUpdated')), error: (e) => this.fail(e) });
  }
}
