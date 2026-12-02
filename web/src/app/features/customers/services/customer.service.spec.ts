import { TestBed } from '@angular/core/testing';

import { CustomerService } from './customer.service';

/**
 * Example unit tests: exercise the feature service directly. When the
 * service is switched to HttpClient, use provideHttpClientTesting() and
 * assert the outgoing requests instead.
 */
describe('CustomerService', () => {
  let service: CustomerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CustomerService);
  });

  it('exposes the seed customers', () => {
    expect(service.customers().length).toBeGreaterThan(0);
    expect(service.total()).toBe(service.customers().length);
  });

  it('creates a customer as ACTIVE and prepends it to the list', done => {
    const before = service.total();

    service
      .create({
        firstName: 'Katherine',
        lastName: 'Johnson',
        email: 'katherine@example.com',
        phoneNumber: null,
      })
      .subscribe(created => {
        expect(created.status).toBe('ACTIVE');
        expect(service.total()).toBe(before + 1);
        expect(service.customers()[0].id).toBe(created.id);
        done();
      });
  });

  it('errors when a customer does not exist', done => {
    service.getById(9999).subscribe({
      error: err => {
        expect(String(err)).toContain('not found');
        done();
      },
    });
  });

  it('removes a customer from the list', done => {
    const victim = service.customers()[0];

    service.remove(victim.id).subscribe(() => {
      expect(service.customers().some(c => c.id === victim.id)).toBeFalse();
      done();
    });
  });
});
