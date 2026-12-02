import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { PageHeaderComponent } from '@app/shared/components/page-header.component';
import { CustomerService } from '../services/customer.service';

/**
 * List page of the example feature: signal-based filtering over the
 * service's state, navigation to detail/create/edit.
 */
@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink, PageHeaderComponent],
  template: `
    <app-page-header
      title="Customers"
      subtitle="Example feature: list, detail and form across the archetype layers."
    >
      <a class="button" routerLink="new">New customer</a>
    </app-page-header>

    <input
      class="search"
      type="search"
      placeholder="Filter by name or e-mail..."
      [ngModel]="filter()"
      (ngModelChange)="filter.set($event)"
    />

    @if (customerService.loading()) {
      <p class="muted">Loading…</p>
    } @else if (filtered().length === 0) {
      <p class="muted">No customers found.</p>
    } @else {
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>E-mail</th>
            <th>Status</th>
            <th>Created</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          @for (customer of filtered(); track customer.id) {
            <tr>
              <td>
                <a [routerLink]="[customer.id]">
                  {{ customer.firstName }} {{ customer.lastName }}
                </a>
              </td>
              <td>{{ customer.email }}</td>
              <td>
                <span class="badge" [class.badge-muted]="customer.status !== 'ACTIVE'">
                  {{ customer.status }}
                </span>
              </td>
              <td>{{ customer.createdAt | date: 'mediumDate' }}</td>
              <td class="row-actions">
                <a [routerLink]="[customer.id, 'edit']">Edit</a>
                <button type="button" (click)="remove(customer.id)">Delete</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    }
  `,
  styles: `
    .search {
      width: 100%;
      padding: 0.5rem 0.75rem;
      margin-bottom: 1rem;
      border: 1px solid var(--color-border);
      border-radius: 6px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: 6px;
    }

    th,
    td {
      padding: 0.6rem 0.75rem;
      text-align: left;
      border-bottom: 1px solid var(--color-border);
      font-size: 0.9rem;
    }

    .badge {
      padding: 0.1rem 0.5rem;
      border-radius: 999px;
      background: #dcfce7;
      color: #166534;
      font-size: 0.75rem;
    }

    .badge-muted {
      background: #f3f4f6;
      color: var(--color-muted);
    }

    .row-actions {
      display: flex;
      gap: 0.75rem;

      button {
        border: none;
        background: none;
        color: var(--color-danger);
        cursor: pointer;
        padding: 0;
        font-size: 0.9rem;
      }
    }

    .muted {
      color: var(--color-muted);
    }

    .button {
      display: inline-block;
      padding: 0.5rem 1rem;
      background: var(--color-primary);
      color: #fff;
      border-radius: 6px;

      &:hover {
        background: var(--color-primary-dark);
        text-decoration: none;
      }
    }
  `,
})
export class CustomerListComponent implements OnInit {
  protected readonly customerService = inject(CustomerService);

  protected readonly filter = signal('');

  protected readonly filtered = computed(() => {
    const term = this.filter().trim().toLowerCase();
    const customers = this.customerService.customers();
    if (!term) return customers;
    return customers.filter(
      c =>
        `${c.firstName} ${c.lastName}`.toLowerCase().includes(term) ||
        c.email.toLowerCase().includes(term),
    );
  });

  ngOnInit(): void {
    this.customerService.load();
  }

  protected remove(id: number): void {
    this.customerService.remove(id).subscribe();
  }
}
