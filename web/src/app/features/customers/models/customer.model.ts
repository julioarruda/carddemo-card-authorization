export type CustomerStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface Customer {
  readonly id: number;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly phoneNumber: string | null;
  readonly status: CustomerStatus;
  readonly createdAt: string;
}

/** Payload for create/update — id and audit fields are server-managed. */
export type CustomerPayload = Omit<Customer, 'id' | 'status' | 'createdAt'>;
