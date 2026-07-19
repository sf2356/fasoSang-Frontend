import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../core/services/api.services';
import { AppNotification } from '../../core/models';

@Component({
  selector: 'app-donneur-notifications',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Mes notifications <span class="badge badge-sang" *ngIf="nonLues > 0">{{ nonLues }} non lue(s)</span></h1>
        <button class="btn btn-outline btn-sm" (click)="toutLire()" [disabled]="nonLues === 0">Tout marquer comme lu</button>
      </div>

      <div class="empty card" *ngIf="notifications.length === 0">Aucune notification.</div>

      <div class="card notif" *ngFor="let n of notifications" [class.unread]="!n.lu">
        <div class="notif-head">
          <span class="type" [ngClass]="typeClass(n)">{{ typeIcon(n) }} {{ n.type }}</span>
          <span class="muted">{{ n.dateEnvoi | date:'dd/MM/yyyy HH:mm' }}</span>
          <div class="spacer"></div>
          <button class="btn btn-ghost btn-sm" *ngIf="!n.lu" (click)="marquerLue(n)">Marquer lu</button>
        </div>
        <strong>{{ n.sujet }}</strong>
        <p class="message">{{ n.message }}</p>
      </div>
    </div>
  `,
  styles: [`
    .notif { margin-bottom: .8rem; }
    .notif.unread { border-left: 4px solid var(--rouge); }
    .notif-head { display: flex; align-items: center; gap: .8rem; margin-bottom: .4rem; font-size: .85rem; }
    .type { font-weight: 700; }
    .type-urgent { color: var(--status-critical); }
    .type-rappel { color: #8a6205; }
    .type-info { color: var(--seq-550); }
    .message { white-space: pre-line; color: var(--text-secondary); font-size: .92rem; margin: .3rem 0 0; }
  `]
})
export class DonneurNotificationsComponent implements OnInit {
  notifications: AppNotification[] = [];
  nonLues = 0;

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.notificationService.mesNotifications().subscribe(n => {
      this.notifications = n.sort((a, b) => b.dateEnvoi.localeCompare(a.dateEnvoi));
      this.nonLues = n.filter(x => !x.lu).length;
    });
  }

  marquerLue(n: AppNotification): void {
    this.notificationService.marquerLue(n.id).subscribe(() => { n.lu = true; this.nonLues = Math.max(0, this.nonLues - 1); });
  }

  toutLire(): void {
    this.notificationService.toutLire().subscribe(() => this.reload());
  }

  typeIcon(n: AppNotification): string {
    switch (n.type) { case 'URGENT': return '🚨'; case 'RAPPEL': return '📅'; default: return 'ℹ️'; }
  }
  typeClass(n: AppNotification): string {
    switch (n.type) { case 'URGENT': return 'type-urgent'; case 'RAPPEL': return 'type-rappel'; default: return 'type-info'; }
  }
}
