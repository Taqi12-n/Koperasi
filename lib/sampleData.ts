import { Member, Transaction, CooperativeSettings } from './types';

/**
 * Sample data intentionally cleared for production deployment.
 * All data is managed through the backend API.
 */

export const SAMPLE_MEMBERS: Member[] = [];

export const SAMPLE_TRANSACTIONS: Transaction[] = [];

export const DEFAULT_SETTINGS: CooperativeSettings = {
  name: 'Koperasi Al-Islam',
  address: '',
  phone: '',
  email: '',
  registrationNumber: '',
  fiscalYearStart: 1,
};
