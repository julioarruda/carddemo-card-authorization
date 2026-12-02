import { Component, effect, inject, input, signal } from '@angular/core';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { NotificationService } from '@app/core/services/notification.service';
import { PageHeaderComponent } from '@app/shared/components/page-header.component';
import { CustomerPayload } from '../models/customer.model';
import { CustomerService } from '../services/customer.service';

/**
 * Create/edit page sharing one typed reactive form. Mode is derived from
 * the optional `id` route param (bound as input): /customers/new vs
 * /customers/:id/edit.
 */
@Component({
  selector: 'app-customer-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent],
  template: `
    <app-page-header [title]="isEdit() ? 'Edit customer' : 'New customer'">
      <a routerLink="/customers">Back to list</a>
    </app-page-header>

    <form [formGroup]="form" (ngSubmit)="submit()">
      <label>
        First name *
        <input formControlName="firstName" />
        @if (showError('firstName')) {
          <span class="error">First name is required (max 100 characters).</span>
        }
      </label>

      <label>
        Last name *
        <input formControlName="lastName" />
        @if (showError('lastName')) {
          <span class="error">Last name is required (max 100 characters).</span>
        }
      </label>

      <label>
        E-mail *
        <input formControlName="email" type="email" />
        @if (showError('email')) {
          <span class="error">A valid e-mail address is required.</span>
        }
      </label>

      <label>
        Phone
        <input formControlName="phoneNumber" />
      </label>

      <div class="form-actions">
        <button type="submit" [disabled]="saving()">
          {{ saving() ? 'Saving…' : isEdit() ? 'Save changes' : 'Create customer' }}
        </button>
      </div>
    </form>
  `,
  styles: `
    form {
      display: grid;
      gap: 1rem;
      max-width: 480px;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: 6px;
      padding: 1.5rem;
    }

    label {
      display: grid;
      gap: 0.35rem;
      font-size: 0.9rem;
      font-weight: 500;
    }

    input {
      padding: 0.5rem 0.75rem;
      border: 1px solid var(--color-border);
      border-radius: 6px;
      font-size: 0.9rem;
    }

    .error {
      color: var(--color-danger);
      font-size: 0.8rem;
      font-weight: 400;
    }

    .form-actions button {
      padding: 0.5rem 1.25rem;
      background: var(--color-primary);
      color: #fff;
      border: none;
      border-radius: 6px;
      cursor: pointer;

      &:disabled {
        opacity: 0.6;
        cursor: default;
      }

      &:hover:not(:disabled) {
        background: var(--color-primary-dark);
      }
    }
  `,
})
export class CustomerFormComponent {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly customerService = inject(CustomerService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  /** Present only on the edit route (/customers/:id/edit). */
  readonly id = input<string>();

  protected readonly saving = signal(false);
  protected readonly isEdit = () => this.id() !== undefined;

  protected readonly form = this.formBuilder.group({
    firstName: ['', [Validators.required, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    phoneNumber: [''],
  });

  constructor() {
    effect(() => {
      const id = this.id();
      if (id === undefined) return;
      this.customerService.getById(Number(id)).subscribe({
        next: customer =>
          this.form.patchValue({
            firstName: customer.firstName,
            lastName: customer.lastName,
            email: customer.email,
            phoneNumber: customer.phoneNumber ?? '',
          }),
        error: () => this.router.navigate(['/customers']),
      });
    });
  }

  protected showError(control: 'firstName' | 'lastName' | 'email'): boolean {
    const field = this.form.controls[control];
    return field.invalid && (field.dirty || field.touched);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const payload: CustomerPayload = {
      firstName: value.firstName,
      lastName: value.lastName,
      email: value.email,
      phoneNumber: value.phoneNumber || null,
    };

    this.saving.set(true);
    const id = this.id();
    const request$ =
      id !== undefined
        ? this.customerService.update(Number(id), payload)
        : this.customerService.create(payload);

    request$.subscribe({
      next: () => {
        this.notifications.success(
          id !== undefined ? 'Customer updated' : 'Customer created',
        );
        this.router.navigate(['/customers']);
      },
      error: () => this.saving.set(false),
    });
  }
}
