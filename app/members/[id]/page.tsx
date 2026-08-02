'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AppShell from '@/components/layout/AppShell';
import AddTransactionDialog from '@/components/transactions/AddTransactionDialog';
import { fetchMemberDetail, updateMember } from '@/lib/api/members';
import { formatCurrency, formatDate } from '@/lib/utils';
import { TRANSACTION_TYPE_LABELS, TRANSACTION_CATEGORIES, TransactionType } from '@/lib/types';
import { toast } from '@/components/ui/ToastProvider';
import {
  ArrowLeft,
  Plus,
  Phone,
  MapPin,
  Calendar,
  TrendingUp,
  CreditCard,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';

function txColor(type: TransactionType): { bg: string; text: string; icon: string } {
  if (TRANSACTION_CATEGORIES.savings.includes(type))
    return { bg: '#DCFCE7', text: '#15803D', icon: '#22C55E' };
  if (type === 'loan_disbursement')
    return { bg: '#FEF3C7', text: '#D97706', icon: '#F59E0B' };
  if (type === 'loan_installment')
    return { bg: '#DBEAFE', text: '#1D4ED8', icon: '#3B82F6' };
  return { bg: '#F3F4F6', text: '#6B7280', icon: '#9CA3AF' };
}

function txSign(type: TransactionType): string {
  if (type === 'loan_disbursement') return '-';
  return '+';
}

export default function MemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const queryClient = useQueryClient();
  const [txDialogOpen, setTxDialogOpen]     = useState(false);
  const [confirmStatus, setConfirmStatus]   = useState(false);

  const { data: member, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['memberDetail', id],
    queryFn: () => fetchMemberDetail(id),
  });

  const statusMutation = useMutation({
    mutationFn: (newStatus: 'active' | 'inactive') =>
      updateMember(id, { status: newStatus }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memberDetail', id] });
      queryClient.invalidateQueries({ queryKey: ['members'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast('Status anggota berhasil diperbarui', 'success');
      setConfirmStatus(false);
    },
    onError: (err: Error) => {
      toast(err.message || 'Gagal memperbarui status', 'error');
      setConfirmStatus(false);
    },
  });

  if (isLoading) {
    return (
      <AppShell>
        <div style={{ padding: '28px 32px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
          Memuat rincian anggota...
        </div>
      </AppShell>
    );
  }

  if (isError || !member) {
    return (
      <AppShell>
        <div style={{ padding: '28px 32px' }}>
          <div className="empty-state">
            <div className="empty-state-title">Gagal memuat data anggota</div>
            <div className="empty-state-desc">{(error as Error)?.message || 'Anggota tidak ditemukan'}</div>
            <div style={{ marginTop: 16, display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button onClick={() => refetch()} className="btn btn-secondary btn-sm">
                <RefreshCw size={13} /> Coba Lagi
              </button>
              <Link href="/members" className="btn btn-secondary btn-sm">
                Kembali ke Anggota
              </Link>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  const memberTxs = member.transactions || [];

  return (
    <AppShell>
      <div style={{ padding: 'clamp(16px, 4vw, 32px) clamp(16px, 4vw, 32px)', maxWidth: 1000, margin: '0 auto', width: '100%' }} className="animate-fade-in">
        {/* Back */}
        <Link
          href="/members"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--color-text-secondary)', fontSize: 13, marginBottom: 20, textDecoration: 'none', fontWeight: 500 }}
        >
          <ArrowLeft size={14} /> Kembali ke Anggota
        </Link>

        {/* Profile Card */}
        <div className="card" style={{ padding: '24px', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
              {/* Avatar */}
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: 'var(--color-primary-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  fontWeight: 700,
                  color: 'var(--color-primary)',
                  flexShrink: 0,
                }}
              >
                {member.name.charAt(0)}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 18, letterSpacing: '-0.02em' }}>{member.name}</div>
                <div style={{ fontFamily: 'monospace', fontSize: 12.5, color: 'var(--color-text-muted)', marginBottom: 10 }}>
                  {member.member_number || (member as any).memberNumber}
                </div>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                  {member.phone && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                      <Phone size={12} /> {member.phone}
                    </span>
                  )}
                  {member.address && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                      <MapPin size={12} /> {member.address}
                    </span>
                  )}
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                    <Calendar size={12} /> Bergabung {formatDate(member.join_date || (member as any).joinDate)}
                  </span>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              {confirmStatus ? (
                <div
                  className="animate-fade-in"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    background: member.status === 'active' ? 'var(--color-danger-light)' : 'var(--color-secondary-light)',
                    border: `1px solid ${member.status === 'active' ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)'}`,
                    borderRadius: 8,
                    padding: '6px 10px',
                  }}
                >
                  <span style={{ fontSize: 12, color: 'var(--color-text-secondary)', whiteSpace: 'nowrap' }}>
                    {member.status === 'active' ? 'Nonaktifkan anggota?' : 'Aktifkan anggota?'}
                  </span>
                  <button
                    onClick={() => statusMutation.mutate(member.status === 'active' ? 'inactive' : 'active')}
                    disabled={statusMutation.isPending}
                    className="btn btn-sm"
                    style={{
                      background: member.status === 'active' ? 'var(--color-danger)' : 'var(--color-secondary)',
                      color: '#fff',
                      padding: '3px 10px',
                      fontSize: 12,
                    }}
                  >
                    {statusMutation.isPending ? '...' : 'Ya'}
                  </button>
                  <button
                    onClick={() => setConfirmStatus(false)}
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '3px 10px', fontSize: 12 }}
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <>
                  <span className={`badge ${member.status === 'active' ? 'badge-green' : 'badge-gray'}`}>
                    {member.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                  </span>
                  <button
                    onClick={() => setConfirmStatus(true)}
                    className="btn btn-ghost btn-sm"
                    style={{
                      gap: 5,
                      color: member.status === 'active' ? 'var(--color-danger)' : 'var(--color-secondary)',
                      fontSize: 12,
                      padding: '4px 10px',
                      border: `1px solid ${member.status === 'active' ? 'rgba(239,68,68,0.25)' : 'rgba(16,185,129,0.25)'}`,
                      borderRadius: 6,
                    }}
                  >
                    {member.status === 'active'
                      ? <><ToggleLeft size={13} /> Nonaktifkan</>
                      : <><ToggleRight size={13} /> Aktifkan</>
                    }
                  </button>
                </>
              )}
              <button onClick={() => setTxDialogOpen(true)} className="btn btn-primary btn-sm">
                <Plus size={13} /> Transaksi
              </button>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="member-stat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
          <div className="stat-card">
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
              <TrendingUp size={14} color="var(--color-secondary)" />
              <span style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Total Simpanan</span>
            </div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-secondary)' }}>
              {formatCurrency(member.total_savings ?? (member as any).totalSavings ?? 0)}
            </div>
          </div>
          <div className="stat-card">
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
              <CreditCard size={14} color="var(--color-warning)" />
              <span style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Total Pinjaman</span>
            </div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-warning)' }}>
              {formatCurrency(member.total_loans ?? (member as any).totalLoans ?? 0)}
            </div>
          </div>
          <div className="stat-card">
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
              <CheckCircle size={14} color="var(--color-primary)" />
              <span style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Total Angsuran</span>
            </div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-primary)' }}>
              {formatCurrency(member.total_installments ?? (member as any).totalInstallments ?? 0)}
            </div>
          </div>
          <div className="stat-card">
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
              <AlertCircle size={14} color={(member.remaining_loan ?? 0) > 0 ? 'var(--color-danger)' : 'var(--color-text-muted)'} />
              <span style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Sisa Pinjaman</span>
            </div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: (member.remaining_loan ?? 0) > 0 ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
              {(member.remaining_loan ?? 0) > 0 ? formatCurrency(member.remaining_loan) : 'Lunas'}
            </div>
          </div>
        </div>

        {/* Transaction Timeline */}
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)' }}>
            <div style={{ fontWeight: 600, fontSize: 13.5 }}>Riwayat Transaksi</div>
            <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 1 }}>{memberTxs.length} transaksi tercatat</div>
          </div>

          {memberTxs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-title">Belum ada transaksi</div>
              <div className="empty-state-desc">Tambahkan transaksi untuk anggota ini.</div>
            </div>
          ) : (
            <div style={{ padding: '8px 20px' }}>
              {memberTxs.map((tx: any) => {
                const type = tx.transaction_type || tx.type;
                const colors = txColor(type as TransactionType);
                const sign = txSign(type as TransactionType);
                return (
                  <div key={tx.id} className="timeline-entry">
                    <div
                      className="timeline-dot"
                      style={{ background: colors.bg, color: colors.icon, flexShrink: 0 }}
                    >
                      <TrendingUp size={14} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--color-text)' }}>
                            {TRANSACTION_TYPE_LABELS[type as TransactionType] || type}
                          </div>
                          {tx.description && (
                            <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)', marginTop: 2 }}>
                              {tx.description}
                            </div>
                          )}
                          <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 3 }}>
                            {formatDate(tx.date)}
                          </div>
                        </div>
                        <div
                          style={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: colors.text,
                            whiteSpace: 'nowrap',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {sign}{formatCurrency(tx.amount)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <AddTransactionDialog
        open={txDialogOpen}
        onClose={() => setTxDialogOpen(false)}
        defaultMemberId={id}
      />
    </AppShell>
  );
}
