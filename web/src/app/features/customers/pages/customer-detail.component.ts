import { DatePipe } from '@angular/common';
import { Component, effect, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { PageHeaderComponent } from '@app/shared/components/page-header.component';
import { Customer } from '../models/customer.model';
import { CustomerService } from '../services/customer.service';

/**
 * Detail page. The `id` input is bound automatically from the route param
 * thanks to withComponentInputBinding() in app.config.ts.
 */
@Component({
  selector: 'app-customer-detail',
  standalone: true,
  imports: [DatePipe, RouterLink, PageHeaderComponent],
  template: `
    @if (customer(); as c) {
      <app-page-header [title]="c.firstName + ' ' + c.lastName" [subtitle]="c.email">
        <a class="link" [routerLink]="['..', c.id, 'edit']">Edit</a>
        <a class="link" routerLink="..">Back to list</a>
      </app-page-header>

      <dl class="detail-grid">
        <dt>Status</dt>
        <dd>{{ c.status }}</dd>
        <dt>Phone</dt>
        <dd>{{ c.phoneNumber ?? '—' }}</dd>
        <dt>Created</dt>
        <dd>{{ c.createdAt | date: 'medium' }}</dd>
      </dl>
    } @else {
      <p class="muted">Loading…</p>
    }
  `,
  styles: `
    .detail-grid {
      display: grid;
      grid-template-columns: 140px 1fr;
      gap: 0.5rem 1rem;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: 6px;
      padding: 1rem;
      margin: 0;

      dt {
        color: var(--color-muted);
        font-size: 0.85rem;
      }

      dd {
        margin: 0;
        font-size: 0.9rem;
      }
    }

    .link {
      margin-left: 1rem;
    }

    .muted {
      color: var(--color-muted);
    }
  `,
})
export class CustomerDetailComponent {
  private readonly customerService = inject(CustomerService);
  private readonly router = inject(Router);

  /** Route param bound as input: /customers/:id */
  readonly id = input.required<string>();

  protected readonly customer = signal<Customer | null>(null);

  constructor() {
    effect(() => {
      const id = Number(this.id());
      this.customerService.getById(id).subscribe({
        next: customer => this.customer.set(customer),
        error: () => this.router.navigate(['/customers']),
      });
    });
  }
}
