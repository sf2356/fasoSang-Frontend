import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface BarDatum { label: string; value: number; }

/**
 * Diagramme en barres horizontales (SVG pur, sans dépendance).
 * Encodage "magnitude" : un seul hue (bleu séquentiel), étiquettes directes,
 * axes discrets — conforme aux règles dataviz (pas d'arc-en-ciel, pas de
 * couleur par rang).
 */
@Component({
  selector: 'app-bar-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="chart" role="img" [attr.aria-label]="ariaLabel">
      <div class="row" *ngFor="let b of bars">
        <span class="lab">{{ b.label }}</span>
        <div class="track">
          <div class="bar" [style.width.%]="b.pct" [title]="b.label + ' : ' + b.value"></div>
        </div>
        <span class="val">{{ b.value }}</span>
      </div>
      <div class="empty" *ngIf="bars.length === 0">Aucune donnée</div>
    </div>
  `,
  styles: [`
    .chart { display: flex; flex-direction: column; gap: 6px; }
    .row { display: grid; grid-template-columns: 52px 1fr 44px; align-items: center; gap: .6rem; }
    .lab { font-size: .85rem; font-weight: 700; color: var(--text-secondary); text-align: right; }
    .track { background: #f1f0ec; border-radius: 4px; height: 18px; overflow: hidden; }
    .bar { height: 100%; background: var(--series-1); border-radius: 0 4px 4px 0; min-width: 2px; transition: width .3s ease; }
    .val { font-size: .85rem; font-variant-numeric: tabular-nums; color: var(--text-primary); font-weight: 600; }
  `]
})
export class BarChartComponent implements OnChanges {
  @Input() data: BarDatum[] = [];
  @Input() ariaLabel = 'Diagramme en barres';

  bars: (BarDatum & { pct: number })[] = [];

  ngOnChanges(): void {
    const max = Math.max(1, ...this.data.map(d => d.value));
    this.bars = this.data.map(d => ({ ...d, pct: (d.value / max) * 100 }));
  }
}
