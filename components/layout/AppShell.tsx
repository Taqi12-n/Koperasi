'use client';

import { ReactNode, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { ArrowLeftRight, BarChart3, BookOpen, LayoutDashboard, LogOut, Plus, Settings, UserRound, Users } from 'lucide-react';
import { FieldShapes, RingsMark } from '@/components/brand/Rings';
import { useAuth } from '@/components/providers/AuthProvider';
import AddTransactionDialog from '@/components/transactions/AddTransactionDialog';
import ToastProvider from '@/components/ui/ToastProvider';
import { fetchSettings } from '@/lib/api/settings';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/members', label: 'Anggota', icon: Users },
  { href: '/transactions', label: 'Transaksi', icon: ArrowLeftRight },
  { href: '/ledger', label: 'Buku kas', icon: BookOpen },
  { href: '/reports', label: 'Laporan', icon: BarChart3 },
];

interface AppShellProps {
  title?: string;
  description?: ReactNode;
  actions?: ReactNode;
  /** Menggantikan judul halaman biasa di bidang biru. */
  hero?: ReactNode;
  narrow?: boolean;
  /** Anggota yang langsung terpilih saat mencatat transaksi. */
  memberId?: string;
  children: ReactNode;
}

export default function AppShell({ title, description, actions, hero, narrow, memberId, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const [recording, setRecording] = useState(false);
  const { data: settings } = useQuery({ queryKey: ['settings'], queryFn: fetchSettings });

  const current = (href: string) =>
    (href === '/' ? pathname === '/' : pathname.startsWith(href)) ? ('page' as const) : undefined;

  return (
    <>
      <header className="field no-print">
        <FieldShapes />
        <div className="wrap">
          <div className="topnav">
            <Link href="/" className="brand">
              <RingsMark />
              <span>{settings?.name || 'Koperasi Al-Islam'}</span>
            </Link>

            <nav className="nav-links" aria-label="Menu utama">
              {NAV_ITEMS.map(({ href, label }) => (
                <Link key={href} href={href} aria-current={current(href)}>{label}</Link>
              ))}
            </nav>

            <div className="nav-tools">
              <button onClick={() => setRecording(true)} className="btn btn-primary" aria-label="Catat transaksi">
                <Plus size={18} aria-hidden="true" /> <span>Catat<span className="wide-only"> transaksi</span></span>
              </button>
              <DropdownMenu.Root>
                <DropdownMenu.Trigger className="btn btn-light btn-icon" aria-label="Menu akun">
                  <UserRound size={18} />
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content className="menu" align="end" sideOffset={8}>
                    <DropdownMenu.Item className="menu-item" onSelect={() => router.push('/settings')}>
                      <Settings size={17} /> Pengaturan
                    </DropdownMenu.Item>
                    <DropdownMenu.Item className="menu-item out" onSelect={logout}>
                      <LogOut size={17} /> Keluar
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </div>
          </div>

          {hero ?? (
            <div className="page-head">
              <div>
                <h1>{title}</h1>
                {description && <p>{description}</p>}
              </div>
              {actions && <div className="page-actions">{actions}</div>}
            </div>
          )}
        </div>
      </header>

      <main className="wrap">
        <div className={`page-body ${narrow ? 'page-narrow' : ''}`}>{children}</div>
      </main>

      <nav className="tabbar no-print" aria-label="Menu utama">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-current={current(href)}>
            <span><Icon size={20} aria-hidden="true" /></span>
            {label}
          </Link>
        ))}
      </nav>

      <AddTransactionDialog open={recording} onClose={() => setRecording(false)} defaultMemberId={memberId} />
      <ToastProvider />
    </>
  );
}
