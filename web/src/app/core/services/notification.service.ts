import { Injectable, signal } from '@angular/core';

export interface Notification {
  readonly id: number;
  readonly kind: 'success' | 'error';
  readonly message: string;
}

/**
 * Minimal signal-based notification store. Replace the rendering with your
 * design system's toast component; the API (success/error) stays the same.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private nextId = 1;

  readonly notifications = signal<readonly Notification[]>([]);

  success(message: string): void {
    this.push('success', message);
  }

  error(message: string): void {
    this.push('error', message);
  }

  dismiss(id: number): void {
    this.notifications.update(list => list.filter(n => n.id !== id));
  }

  private push(kind: Notification['kind'], message: string): void {
    const notification: Notification = { id: this.nextId++, kind, message };
    this.notifications.update(list => [...list, notification]);
    // Auto-dismiss so the store never grows unbounded.
    setTimeout(() => this.dismiss(notification.id), 5000);
  }
}
