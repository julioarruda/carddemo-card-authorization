import { Injectable, computed, signal } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';

import { Customer, CustomerPayload } from '../models/customer.model';

/**
 * Feature service owning the customers state (signals) and the data access.
 *
 * The archetype ships with an in-memory dataset and simulated latency so it
 * runs without a backend. To integrate a real API, replace the bodies of
 * load/create/update/remove with HttpClient calls (inject HttpClient and
 * keep the same signatures) — components do not change.
 */
@Injectable({ providedIn: 'root' })
export class CustomerService {
  private readonly customersState = signal<readonly Customer[]>(SEED_CUSTOMERS);
  private readonly loadingState = signal(false);
  private nextId = SEED_CUSTOMERS.length + 1;

  readonly customers = this.customersState.asReadonly();
  readonly loading = this.loadingState.asReadonly();
  readonly total = computed(() => this.customersState().length);

  load(): void {
    // With a real backend: this.http.get<Customer[]>('/api/v1/customers')
    this.loadingState.set(true);
    of(this.customersState())
      .pipe(delay(300))
      .subscribe(() => this.loadingState.set(false));
  }

  getById(id: number): Observable<Customer> {
    const customer = this.customersState().find(c => c.id === id);
    return customer
      ? of(customer).pipe(delay(150))
      : throwError(() => new Error(`Customer ${id} not found`));
  }

  create(payload: CustomerPayload): Observable<Customer> {
    const customer: Customer = {
      ...payload,
      id: this.nextId++,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };
    this.customersState.update(list => [customer, ...list]);
    return of(customer).pipe(delay(150));
  }

  update(id: number, payload: CustomerPayload): Observable<Customer> {
    const existing = this.customersState().find(c => c.id === id);
    if (!existing) {
      return throwError(() => new Error(`Customer ${id} not found`));
    }
    const updated: Customer = { ...existing, ...payload };
    this.customersState.update(list => list.map(c => (c.id === id ? updated : c)));
    return of(updated).pipe(delay(150));
  }

  remove(id: number): Observable<void> {
    this.customersState.update(list => list.filter(c => c.id !== id));
    return of(void 0).pipe(delay(150));
  }
}

const SEED_CUSTOMERS: readonly Customer[] = [
  {
    id: 1,
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@example.com',
    phoneNumber: '555-0100',
    status: 'ACTIVE',
    createdAt: '2026-01-15T10:00:00Z',
  },
  {
    id: 2,
    firstName: 'Grace',
    lastName: 'Hopper',
    email: 'grace@example.com',
    phoneNumber: null,
    status: 'ACTIVE',
    createdAt: '2026-02-20T14:30:00Z',
  },
  {
    id: 3,
    firstName: 'Alan',
    lastName: 'Turing',
    email: 'alan@example.com',
    phoneNumber: '555-0102',
    status: 'INACTIVE',
    createdAt: '2026-03-05T09:15:00Z',
  },
];
