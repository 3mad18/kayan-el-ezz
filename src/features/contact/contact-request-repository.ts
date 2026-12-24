import type { SupabaseClient } from '@supabase/supabase-js';

export interface ContactRequestInput {
  fullName: string;
  phone: string;
  email: string;
  country: string;
  serviceType: string;
  message: string;
}

export interface ContactRequestRepository {
  create(input: ContactRequestInput): Promise<void>;
}

export class ContactRequestRepositoryUnavailableError extends Error {
  constructor() {
    super('The contact request service is not configured.');
    this.name = 'ContactRequestRepositoryUnavailableError';
  }
}

export function createContactRequestRepository(getClient: () => SupabaseClient | null): ContactRequestRepository {
  return {
    async create(input) {
      const client = getClient();
      if (!client) throw new ContactRequestRepositoryUnavailableError();
      const { error } = await client.from('contact_requests').insert({
        full_name: input.fullName.trim(),
        phone: input.phone.trim(),
        email: input.email.trim() || null,
        country: input.country.trim(),
        service_type: input.serviceType.trim(),
        message: input.message.trim()
      });
      if (error) throw error;
    }
  };
}
