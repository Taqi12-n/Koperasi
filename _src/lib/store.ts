'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Member, Transaction, CooperativeSettings } from './types';
import { SAMPLE_MEMBERS, SAMPLE_TRANSACTIONS, DEFAULT_SETTINGS } from './sampleData';
import { generateId, nowISO } from './utils';

interface KoperasiStore {
  members: Member[];
  transactions: Transaction[];
  settings: CooperativeSettings;

  // Member actions
  addMember: (member: Omit<Member, 'id'>) => Member;
  updateMember: (id: string, updates: Partial<Member>) => void;
  deleteMember: (id: string) => void;

  // Transaction actions
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => Transaction;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;

  // Settings
  updateSettings: (updates: Partial<CooperativeSettings>) => void;

  // Reset
  resetToSampleData: () => void;
  clearAllData: () => void;
}

export const useKoperasiStore = create<KoperasiStore>()(
  persist(
    (set, get) => ({
      members: SAMPLE_MEMBERS,
      transactions: SAMPLE_TRANSACTIONS,
      settings: DEFAULT_SETTINGS,

      addMember: (member) => {
        const newMember: Member = { ...member, id: generateId() };
        set((state) => ({ members: [...state.members, newMember] }));
        return newMember;
      },

      updateMember: (id, updates) => {
        set((state) => ({
          members: state.members.map((m) => (m.id === id ? { ...m, ...updates } : m)),
        }));
        // Also update memberName in transactions if name changed
        if (updates.name) {
          set((state) => ({
            transactions: state.transactions.map((t) =>
              t.memberId === id ? { ...t, memberName: updates.name! } : t
            ),
          }));
        }
      },

      deleteMember: (id) => {
        set((state) => ({
          members: state.members.filter((m) => m.id !== id),
        }));
      },

      addTransaction: (tx) => {
        const newTx: Transaction = { ...tx, id: generateId(), createdAt: nowISO() };
        set((state) => ({ transactions: [...state.transactions, newTx] }));
        return newTx;
      },

      updateTransaction: (id, updates) => {
        set((state) => ({
          transactions: state.transactions.map((t) =>
            t.id === id ? { ...t, ...updates } : t
          ),
        }));
      },

      deleteTransaction: (id) => {
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
        }));
      },

      updateSettings: (updates) => {
        set((state) => ({ settings: { ...state.settings, ...updates } }));
      },

      resetToSampleData: () => {
        set({ members: SAMPLE_MEMBERS, transactions: SAMPLE_TRANSACTIONS });
      },

      clearAllData: () => {
        set({ members: [], transactions: [] });
      },
    }),
    {
      name: 'koperasi-storage',
      version: 1,
    }
  )
);
