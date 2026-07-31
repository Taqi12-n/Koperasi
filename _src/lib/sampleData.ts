import { Member, Transaction, CooperativeSettings } from './types';
import { generateId } from './utils';

const today = (offset = 0): string => {
  const d = new Date('2026-07-31');
  d.setDate(d.getDate() - offset);
  return d.toISOString().split('T')[0];
};

export const SAMPLE_MEMBERS: Member[] = [
  {
    id: 'm1',
    memberNumber: 'KOP-0001',
    name: 'Budi Santoso',
    phone: '0812-3456-7890',
    address: 'Jl. Merdeka No. 12, Jakarta Pusat',
    joinDate: '2024-01-15',
    status: 'active',
  },
  {
    id: 'm2',
    memberNumber: 'KOP-0002',
    name: 'Siti Rahayu',
    phone: '0878-2345-6789',
    address: 'Jl. Sudirman No. 45, Jakarta Selatan',
    joinDate: '2024-02-01',
    status: 'active',
  },
  {
    id: 'm3',
    memberNumber: 'KOP-0003',
    name: 'Ahmad Fauzi',
    phone: '0856-3456-7891',
    address: 'Jl. Gatot Subroto No. 78, Bekasi',
    joinDate: '2024-03-10',
    status: 'active',
  },
  {
    id: 'm4',
    memberNumber: 'KOP-0004',
    name: 'Dewi Kusuma',
    phone: '0821-4567-8902',
    address: 'Jl. Ahmad Yani No. 23, Depok',
    joinDate: '2024-04-05',
    status: 'active',
  },
  {
    id: 'm5',
    memberNumber: 'KOP-0005',
    name: 'Rudi Hartono',
    phone: '0813-5678-9013',
    address: 'Jl. Cendrawasih No. 56, Tangerang',
    joinDate: '2024-05-20',
    status: 'active',
  },
  {
    id: 'm6',
    memberNumber: 'KOP-0006',
    name: 'Nurul Hidayah',
    phone: '0895-6789-0124',
    address: 'Jl. Flamboyan No. 89, Bogor',
    joinDate: '2024-06-12',
    status: 'active',
  },
  {
    id: 'm7',
    memberNumber: 'KOP-0007',
    name: 'Hendra Wijaya',
    phone: '0812-7890-1235',
    address: 'Jl. Anggrek No. 34, Jakarta Barat',
    joinDate: '2024-07-08',
    status: 'inactive',
  },
  {
    id: 'm8',
    memberNumber: 'KOP-0008',
    name: 'Rina Marlina',
    phone: '0877-8901-2346',
    address: 'Jl. Melati No. 67, Jakarta Timur',
    joinDate: '2024-08-15',
    status: 'active',
  },
];

export const SAMPLE_TRANSACTIONS: Transaction[] = [
  // ─── Simpanan Pokok (Principal savings — one-time at join) ───
  { id: 'tx-001', date: '2024-01-15', memberId: 'm1', memberName: 'Budi Santoso', type: 'principal_savings', amount: 500000, description: 'Simpanan pokok anggota baru', createdAt: '2024-01-15T09:00:00Z' },
  { id: 'tx-002', date: '2024-02-01', memberId: 'm2', memberName: 'Siti Rahayu', type: 'principal_savings', amount: 500000, description: 'Simpanan pokok anggota baru', createdAt: '2024-02-01T09:00:00Z' },
  { id: 'tx-003', date: '2024-03-10', memberId: 'm3', memberName: 'Ahmad Fauzi', type: 'principal_savings', amount: 500000, description: 'Simpanan pokok anggota baru', createdAt: '2024-03-10T09:00:00Z' },
  { id: 'tx-004', date: '2024-04-05', memberId: 'm4', memberName: 'Dewi Kusuma', type: 'principal_savings', amount: 500000, description: 'Simpanan pokok anggota baru', createdAt: '2024-04-05T09:00:00Z' },
  { id: 'tx-005', date: '2024-05-20', memberId: 'm5', memberName: 'Rudi Hartono', type: 'principal_savings', amount: 500000, description: 'Simpanan pokok anggota baru', createdAt: '2024-05-20T09:00:00Z' },
  { id: 'tx-006', date: '2024-06-12', memberId: 'm6', memberName: 'Nurul Hidayah', type: 'principal_savings', amount: 500000, description: 'Simpanan pokok anggota baru', createdAt: '2024-06-12T09:00:00Z' },
  { id: 'tx-007', date: '2024-07-08', memberId: 'm7', memberName: 'Hendra Wijaya', type: 'principal_savings', amount: 500000, description: 'Simpanan pokok anggota baru', createdAt: '2024-07-08T09:00:00Z' },
  { id: 'tx-008', date: '2024-08-15', memberId: 'm8', memberName: 'Rina Marlina', type: 'principal_savings', amount: 500000, description: 'Simpanan pokok anggota baru', createdAt: '2024-08-15T09:00:00Z' },

  // ─── Simpanan Wajib (Mandatory monthly savings) ───
  { id: 'tx-101', date: '2026-01-05', memberId: 'm1', memberName: 'Budi Santoso', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Januari 2026', createdAt: '2026-01-05T10:00:00Z' },
  { id: 'tx-102', date: '2026-02-05', memberId: 'm1', memberName: 'Budi Santoso', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Februari 2026', createdAt: '2026-02-05T10:00:00Z' },
  { id: 'tx-103', date: '2026-03-05', memberId: 'm1', memberName: 'Budi Santoso', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Maret 2026', createdAt: '2026-03-05T10:00:00Z' },
  { id: 'tx-104', date: '2026-04-05', memberId: 'm1', memberName: 'Budi Santoso', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib April 2026', createdAt: '2026-04-05T10:00:00Z' },
  { id: 'tx-105', date: '2026-05-05', memberId: 'm1', memberName: 'Budi Santoso', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Mei 2026', createdAt: '2026-05-05T10:00:00Z' },
  { id: 'tx-106', date: '2026-06-05', memberId: 'm1', memberName: 'Budi Santoso', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Juni 2026', createdAt: '2026-06-05T10:00:00Z' },
  { id: 'tx-107', date: '2026-07-05', memberId: 'm1', memberName: 'Budi Santoso', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Juli 2026', createdAt: '2026-07-05T10:00:00Z' },

  { id: 'tx-201', date: '2026-01-07', memberId: 'm2', memberName: 'Siti Rahayu', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Januari 2026', createdAt: '2026-01-07T10:00:00Z' },
  { id: 'tx-202', date: '2026-02-07', memberId: 'm2', memberName: 'Siti Rahayu', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Februari 2026', createdAt: '2026-02-07T10:00:00Z' },
  { id: 'tx-203', date: '2026-03-07', memberId: 'm2', memberName: 'Siti Rahayu', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Maret 2026', createdAt: '2026-03-07T10:00:00Z' },
  { id: 'tx-204', date: '2026-04-07', memberId: 'm2', memberName: 'Siti Rahayu', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib April 2026', createdAt: '2026-04-07T10:00:00Z' },
  { id: 'tx-205', date: '2026-05-07', memberId: 'm2', memberName: 'Siti Rahayu', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Mei 2026', createdAt: '2026-05-07T10:00:00Z' },
  { id: 'tx-206', date: '2026-06-07', memberId: 'm2', memberName: 'Siti Rahayu', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Juni 2026', createdAt: '2026-06-07T10:00:00Z' },
  { id: 'tx-207', date: '2026-07-07', memberId: 'm2', memberName: 'Siti Rahayu', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Juli 2026', createdAt: '2026-07-07T10:00:00Z' },

  { id: 'tx-301', date: '2026-01-10', memberId: 'm3', memberName: 'Ahmad Fauzi', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Januari 2026', createdAt: '2026-01-10T10:00:00Z' },
  { id: 'tx-302', date: '2026-02-10', memberId: 'm3', memberName: 'Ahmad Fauzi', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Februari 2026', createdAt: '2026-02-10T10:00:00Z' },
  { id: 'tx-303', date: '2026-03-10', memberId: 'm3', memberName: 'Ahmad Fauzi', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Maret 2026', createdAt: '2026-03-10T10:00:00Z' },
  { id: 'tx-304', date: '2026-04-10', memberId: 'm3', memberName: 'Ahmad Fauzi', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib April 2026', createdAt: '2026-04-10T10:00:00Z' },
  { id: 'tx-305', date: '2026-05-10', memberId: 'm3', memberName: 'Ahmad Fauzi', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Mei 2026', createdAt: '2026-05-10T10:00:00Z' },
  { id: 'tx-306', date: '2026-06-10', memberId: 'm3', memberName: 'Ahmad Fauzi', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Juni 2026', createdAt: '2026-06-10T10:00:00Z' },
  { id: 'tx-307', date: '2026-07-10', memberId: 'm3', memberName: 'Ahmad Fauzi', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Juli 2026', createdAt: '2026-07-10T10:00:00Z' },

  // Repeat for m4, m5, m6, m8 with similar pattern  
  { id: 'tx-401', date: '2026-01-08', memberId: 'm4', memberName: 'Dewi Kusuma', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Januari 2026', createdAt: '2026-01-08T10:00:00Z' },
  { id: 'tx-402', date: '2026-02-08', memberId: 'm4', memberName: 'Dewi Kusuma', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Februari 2026', createdAt: '2026-02-08T10:00:00Z' },
  { id: 'tx-403', date: '2026-03-08', memberId: 'm4', memberName: 'Dewi Kusuma', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Maret 2026', createdAt: '2026-03-08T10:00:00Z' },
  { id: 'tx-404', date: '2026-04-08', memberId: 'm4', memberName: 'Dewi Kusuma', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib April 2026', createdAt: '2026-04-08T10:00:00Z' },
  { id: 'tx-405', date: '2026-05-08', memberId: 'm4', memberName: 'Dewi Kusuma', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Mei 2026', createdAt: '2026-05-08T10:00:00Z' },
  { id: 'tx-406', date: '2026-06-08', memberId: 'm4', memberName: 'Dewi Kusuma', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Juni 2026', createdAt: '2026-06-08T10:00:00Z' },
  { id: 'tx-407', date: '2026-07-08', memberId: 'm4', memberName: 'Dewi Kusuma', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Juli 2026', createdAt: '2026-07-08T10:00:00Z' },

  { id: 'tx-501', date: '2026-01-12', memberId: 'm5', memberName: 'Rudi Hartono', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Januari 2026', createdAt: '2026-01-12T10:00:00Z' },
  { id: 'tx-502', date: '2026-02-12', memberId: 'm5', memberName: 'Rudi Hartono', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Februari 2026', createdAt: '2026-02-12T10:00:00Z' },
  { id: 'tx-503', date: '2026-03-12', memberId: 'm5', memberName: 'Rudi Hartono', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Maret 2026', createdAt: '2026-03-12T10:00:00Z' },
  { id: 'tx-504', date: '2026-04-12', memberId: 'm5', memberName: 'Rudi Hartono', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib April 2026', createdAt: '2026-04-12T10:00:00Z' },
  { id: 'tx-505', date: '2026-05-12', memberId: 'm5', memberName: 'Rudi Hartono', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Mei 2026', createdAt: '2026-05-12T10:00:00Z' },
  { id: 'tx-506', date: '2026-06-12', memberId: 'm5', memberName: 'Rudi Hartono', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Juni 2026', createdAt: '2026-06-12T10:00:00Z' },
  { id: 'tx-507', date: '2026-07-12', memberId: 'm5', memberName: 'Rudi Hartono', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Juli 2026', createdAt: '2026-07-12T10:00:00Z' },

  { id: 'tx-601', date: '2026-01-14', memberId: 'm6', memberName: 'Nurul Hidayah', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Januari 2026', createdAt: '2026-01-14T10:00:00Z' },
  { id: 'tx-602', date: '2026-02-14', memberId: 'm6', memberName: 'Nurul Hidayah', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Februari 2026', createdAt: '2026-02-14T10:00:00Z' },
  { id: 'tx-603', date: '2026-03-14', memberId: 'm6', memberName: 'Nurul Hidayah', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Maret 2026', createdAt: '2026-03-14T10:00:00Z' },
  { id: 'tx-604', date: '2026-04-14', memberId: 'm6', memberName: 'Nurul Hidayah', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib April 2026', createdAt: '2026-04-14T10:00:00Z' },
  { id: 'tx-605', date: '2026-05-14', memberId: 'm6', memberName: 'Nurul Hidayah', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Mei 2026', createdAt: '2026-05-14T10:00:00Z' },
  { id: 'tx-606', date: '2026-06-14', memberId: 'm6', memberName: 'Nurul Hidayah', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Juni 2026', createdAt: '2026-06-14T10:00:00Z' },
  { id: 'tx-607', date: '2026-07-14', memberId: 'm6', memberName: 'Nurul Hidayah', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Juli 2026', createdAt: '2026-07-14T10:00:00Z' },

  { id: 'tx-801', date: '2026-01-18', memberId: 'm8', memberName: 'Rina Marlina', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Januari 2026', createdAt: '2026-01-18T10:00:00Z' },
  { id: 'tx-802', date: '2026-02-18', memberId: 'm8', memberName: 'Rina Marlina', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Februari 2026', createdAt: '2026-02-18T10:00:00Z' },
  { id: 'tx-803', date: '2026-03-18', memberId: 'm8', memberName: 'Rina Marlina', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Maret 2026', createdAt: '2026-03-18T10:00:00Z' },
  { id: 'tx-804', date: '2026-04-18', memberId: 'm8', memberName: 'Rina Marlina', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib April 2026', createdAt: '2026-04-18T10:00:00Z' },
  { id: 'tx-805', date: '2026-05-18', memberId: 'm8', memberName: 'Rina Marlina', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Mei 2026', createdAt: '2026-05-18T10:00:00Z' },
  { id: 'tx-806', date: '2026-06-18', memberId: 'm8', memberName: 'Rina Marlina', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Juni 2026', createdAt: '2026-06-18T10:00:00Z' },
  { id: 'tx-807', date: '2026-07-18', memberId: 'm8', memberName: 'Rina Marlina', type: 'mandatory_savings', amount: 100000, description: 'Simpanan wajib Juli 2026', createdAt: '2026-07-18T10:00:00Z' },

  // ─── Voluntary savings ───
  { id: 'tx-v01', date: '2026-03-15', memberId: 'm1', memberName: 'Budi Santoso', type: 'voluntary_savings', amount: 1000000, description: 'Tabungan sukarela Maret', createdAt: '2026-03-15T10:00:00Z' },
  { id: 'tx-v02', date: '2026-05-20', memberId: 'm2', memberName: 'Siti Rahayu', type: 'voluntary_savings', amount: 750000, description: 'Tabungan sukarela Mei', createdAt: '2026-05-20T10:00:00Z' },
  { id: 'tx-v03', date: '2026-06-25', memberId: 'm4', memberName: 'Dewi Kusuma', type: 'voluntary_savings', amount: 500000, description: 'Tabungan sukarela Juni', createdAt: '2026-06-25T10:00:00Z' },
  { id: 'tx-v04', date: '2026-07-10', memberId: 'm1', memberName: 'Budi Santoso', type: 'voluntary_savings', amount: 500000, description: 'Tabungan sukarela Juli', createdAt: '2026-07-10T10:00:00Z' },
  { id: 'tx-v05', date: '2026-07-20', memberId: 'm3', memberName: 'Ahmad Fauzi', type: 'voluntary_savings', amount: 300000, description: 'Tabungan sukarela Juli', createdAt: '2026-07-20T10:00:00Z' },

  // ─── Loan Disbursements ───
  { id: 'tx-l01', date: '2026-02-15', memberId: 'm1', memberName: 'Budi Santoso', type: 'loan_disbursement', amount: 5000000, description: 'Pinjaman modal usaha', createdAt: '2026-02-15T11:00:00Z' },
  { id: 'tx-l02', date: '2026-03-20', memberId: 'm3', memberName: 'Ahmad Fauzi', type: 'loan_disbursement', amount: 3000000, description: 'Pinjaman kebutuhan rumah tangga', createdAt: '2026-03-20T11:00:00Z' },
  { id: 'tx-l03', date: '2026-05-10', memberId: 'm5', memberName: 'Rudi Hartono', type: 'loan_disbursement', amount: 4000000, description: 'Pinjaman pendidikan anak', createdAt: '2026-05-10T11:00:00Z' },
  { id: 'tx-l04', date: '2026-06-01', memberId: 'm2', memberName: 'Siti Rahayu', type: 'loan_disbursement', amount: 2000000, description: 'Pinjaman modal usaha kecil', createdAt: '2026-06-01T11:00:00Z' },
  { id: 'tx-l05', date: '2026-07-15', memberId: 'm4', memberName: 'Dewi Kusuma', type: 'loan_disbursement', amount: 3500000, description: 'Pinjaman renovasi rumah', createdAt: '2026-07-15T11:00:00Z' },

  // ─── Installments ───
  { id: 'tx-i01', date: '2026-03-15', memberId: 'm1', memberName: 'Budi Santoso', type: 'loan_installment', amount: 500000, description: 'Angsuran ke-1 pinjaman modal usaha', createdAt: '2026-03-15T12:00:00Z' },
  { id: 'tx-i02', date: '2026-04-15', memberId: 'm1', memberName: 'Budi Santoso', type: 'loan_installment', amount: 500000, description: 'Angsuran ke-2 pinjaman modal usaha', createdAt: '2026-04-15T12:00:00Z' },
  { id: 'tx-i03', date: '2026-05-15', memberId: 'm1', memberName: 'Budi Santoso', type: 'loan_installment', amount: 500000, description: 'Angsuran ke-3 pinjaman modal usaha', createdAt: '2026-05-15T12:00:00Z' },
  { id: 'tx-i04', date: '2026-06-15', memberId: 'm1', memberName: 'Budi Santoso', type: 'loan_installment', amount: 500000, description: 'Angsuran ke-4 pinjaman modal usaha', createdAt: '2026-06-15T12:00:00Z' },
  { id: 'tx-i05', date: '2026-07-15', memberId: 'm1', memberName: 'Budi Santoso', type: 'loan_installment', amount: 500000, description: 'Angsuran ke-5 pinjaman modal usaha', createdAt: '2026-07-15T12:00:00Z' },

  { id: 'tx-i06', date: '2026-04-20', memberId: 'm3', memberName: 'Ahmad Fauzi', type: 'loan_installment', amount: 300000, description: 'Angsuran ke-1 kebutuhan rumah tangga', createdAt: '2026-04-20T12:00:00Z' },
  { id: 'tx-i07', date: '2026-05-20', memberId: 'm3', memberName: 'Ahmad Fauzi', type: 'loan_installment', amount: 300000, description: 'Angsuran ke-2 kebutuhan rumah tangga', createdAt: '2026-05-20T12:00:00Z' },
  { id: 'tx-i08', date: '2026-06-20', memberId: 'm3', memberName: 'Ahmad Fauzi', type: 'loan_installment', amount: 300000, description: 'Angsuran ke-3 kebutuhan rumah tangga', createdAt: '2026-06-20T12:00:00Z' },
  { id: 'tx-i09', date: '2026-07-20', memberId: 'm3', memberName: 'Ahmad Fauzi', type: 'loan_installment', amount: 300000, description: 'Angsuran ke-4 kebutuhan rumah tangga', createdAt: '2026-07-20T12:00:00Z' },

  { id: 'tx-i10', date: '2026-06-10', memberId: 'm5', memberName: 'Rudi Hartono', type: 'loan_installment', amount: 400000, description: 'Angsuran ke-1 pinjaman pendidikan', createdAt: '2026-06-10T12:00:00Z' },
  { id: 'tx-i11', date: '2026-07-10', memberId: 'm5', memberName: 'Rudi Hartono', type: 'loan_installment', amount: 400000, description: 'Angsuran ke-2 pinjaman pendidikan', createdAt: '2026-07-10T12:00:00Z' },

  { id: 'tx-i12', date: '2026-07-01', memberId: 'm2', memberName: 'Siti Rahayu', type: 'loan_installment', amount: 250000, description: 'Angsuran ke-1 modal usaha kecil', createdAt: '2026-07-01T12:00:00Z' },

  // ─── Cash In/Out ───
  { id: 'tx-c01', date: '2026-01-02', memberId: null, memberName: 'Koperasi', type: 'cash_in', amount: 2000000, description: 'Modal awal koperasi tahun 2026', createdAt: '2026-01-02T08:00:00Z' },
  { id: 'tx-c02', date: '2026-02-28', memberId: null, memberName: 'Koperasi', type: 'cash_out', amount: 150000, description: 'Biaya operasional kantor Februari', createdAt: '2026-02-28T08:00:00Z' },
  { id: 'tx-c03', date: '2026-03-31', memberId: null, memberName: 'Koperasi', type: 'cash_out', amount: 150000, description: 'Biaya operasional kantor Maret', createdAt: '2026-03-31T08:00:00Z' },
  { id: 'tx-c04', date: '2026-04-30', memberId: null, memberName: 'Koperasi', type: 'cash_out', amount: 150000, description: 'Biaya operasional kantor April', createdAt: '2026-04-30T08:00:00Z' },
  { id: 'tx-c05', date: '2026-05-31', memberId: null, memberName: 'Koperasi', type: 'cash_out', amount: 150000, description: 'Biaya operasional kantor Mei', createdAt: '2026-05-31T08:00:00Z' },
  { id: 'tx-c06', date: '2026-06-30', memberId: null, memberName: 'Koperasi', type: 'cash_out', amount: 150000, description: 'Biaya operasional kantor Juni', createdAt: '2026-06-30T08:00:00Z' },
  { id: 'tx-c07', date: '2026-07-31', memberId: null, memberName: 'Koperasi', type: 'cash_out', amount: 150000, description: 'Biaya operasional kantor Juli', createdAt: '2026-07-31T08:00:00Z' },

  // ─── Savings deposits ───
  { id: 'tx-s01', date: '2026-07-28', memberId: 'm1', memberName: 'Budi Santoso', type: 'savings_deposit', amount: 500000, description: 'Setoran simpanan Juli', createdAt: '2026-07-28T10:00:00Z' },
  { id: 'tx-s02', date: '2026-07-29', memberId: 'm2', memberName: 'Siti Rahayu', type: 'savings_deposit', amount: 300000, description: 'Setoran simpanan Juli', createdAt: '2026-07-29T10:00:00Z' },
  { id: 'tx-s03', date: '2026-07-30', memberId: 'm6', memberName: 'Nurul Hidayah', type: 'savings_deposit', amount: 750000, description: 'Setoran simpanan ekstra', createdAt: '2026-07-30T10:00:00Z' },
  { id: 'tx-s04', date: '2026-07-31', memberId: 'm8', memberName: 'Rina Marlina', type: 'savings_deposit', amount: 200000, description: 'Setoran simpanan Juli', createdAt: '2026-07-31T10:00:00Z' },
];

export const DEFAULT_SETTINGS: CooperativeSettings = {
  name: 'Koperasi Simpan Pinjam Bersama',
  address: 'Jl. Koperasi No. 1, Jakarta Pusat 10110',
  phone: '021-1234-5678',
  email: 'admin@koperasibersama.co.id',
  registrationNumber: '1234/KOP/2024',
  fiscalYearStart: 1,
};
