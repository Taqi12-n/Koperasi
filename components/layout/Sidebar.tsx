'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Settings,
  Users,
  ArrowLeftRight,
  BookOpen,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Building2,
  LogOut,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { fetchSettings } from '@/lib/api/settings';
import { useAuth } from '@/components/providers/AuthProvider';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/members', label: 'Anggota', icon: Users },
  { href: '/transactions', label: 'Transaksi', icon: ArrowLeftRight },
  { href: '/ledger', label: 'Buku Kas', icon: BookOpen },
  { href: '/reports', label: 'Laporan', icon: BarChart3 },
  { href: '/settings', label: 'Pengaturan', icon: Settings },
];

export default function Sidebar({ onClose, isOpen }: { onClose?: () => void; isOpen?: boolean }) {
  const [collapsed, setCollapsed] = useState(false);
  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const pathname = usePathname();
  const { logout } = useAuth();

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: fetchSettings,
  });

  const appName = settings?.name || 'Koperasi Al-Islam';
  const initials = appName
    .split(' ')
    .slice(0, 2)
    .map((w: string) => w[0])
    .join('')
    .toUpperCase();

  return (
    <aside
      className={isOpen ? 'mobile-open' : ''}
      style={{
        width: collapsed ? 56 : 220,
        minWidth: collapsed ? 56 : 220,
        background: 'var(--color-sidebar)',
        borderRight: '1px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'sticky',
        top: 0,
        overflow: 'hidden',
        transition: 'width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)',
        zIndex: 10,
      }}
    >
      {/* ── Logo / Header ── */}
      <div
        style={{
          padding: collapsed ? '14px 12px' : '14px 14px',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          minHeight: 57,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: 9,
            background: 'linear-gradient(135deg, var(--color-primary) 0%, #1D4ED8 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 2px 8px rgba(37,99,235,0.3)',
            fontSize: 10.5,
            fontWeight: 800,
            color: '#fff',
            letterSpacing: '-0.02em',
          }}
        >
          {initials || <Building2 size={13} color="#fff" strokeWidth={2.5} />}
        </div>
        {!collapsed && (
          <div style={{ overflow: 'hidden', flex: 1 }}>
            <div
              style={{
                fontSize: 12.5,
                fontWeight: 700,
                color: 'var(--color-text)',
                lineHeight: 1.25,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {appName.split(' ').slice(0, 3).join(' ')}
            </div>
            <div
              style={{
                fontSize: 10,
                color: 'var(--color-text-muted)',
                marginTop: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <span
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  background: 'var(--color-secondary)',
                  display: 'inline-block',
                  flexShrink: 0,
                }}
              />
              Admin Panel
            </div>
          </div>
        )}
      </div>

      {/* ── Navigation ── */}
      <nav style={{ flex: 1, padding: '8px 8px 0', overflowY: 'auto', overflowX: 'hidden' }}>
        {!collapsed && (
          <div className="sidebar-section-label">Menu</div>
        )}

        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={`sidebar-link ${isActive ? 'active' : ''}`}
              style={{
                marginBottom: 1,
                justifyContent: collapsed ? 'center' : 'flex-start',
                padding: collapsed ? '8px' : '7px 10px',
                position: 'relative',
              }}
              title={collapsed ? label : undefined}
            >
              {isActive && !collapsed && (
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: '20%',
                    bottom: '20%',
                    width: 3,
                    borderRadius: '0 2px 2px 0',
                    background: 'var(--color-primary)',
                  }}
                />
              )}
              <Icon
                size={15}
                strokeWidth={isActive ? 2.5 : 2}
                className="sidebar-icon"
                style={{ flexShrink: 0 }}
              />
              {!collapsed && (
                <span
                  className="sidebar-label"
                  style={{ overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 13 }}
                >
                  {label}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* ── Footer ── */}
      <div style={{ padding: '8px', borderTop: '1px solid var(--color-border)' }}>
        {/* Logout */}
        {logoutConfirm && !collapsed ? (
          <div
            className="animate-fade-in"
            style={{
              background: 'var(--color-danger-light)',
              border: '1px solid rgba(239,68,68,0.2)',
              borderRadius: 8,
              padding: '10px 10px',
              marginBottom: 6,
            }}
          >
            <div style={{ fontSize: 11.5, color: 'var(--color-danger)', fontWeight: 600, marginBottom: 8 }}>
              Yakin ingin keluar?
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                onClick={logout}
                className="btn btn-danger btn-sm"
                style={{ flex: 1, fontSize: 11.5, padding: '4px 8px' }}
              >
                Ya, Keluar
              </button>
              <button
                onClick={() => setLogoutConfirm(false)}
                className="btn btn-secondary btn-sm"
                style={{ flex: 1, fontSize: 11.5, padding: '4px 8px' }}
              >
                Batal
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => {
              if (collapsed) { logout(); } else { setLogoutConfirm(true); }
            }}
            className="btn btn-ghost btn-sm"
            style={{
              width: '100%',
              justifyContent: collapsed ? 'center' : 'flex-start',
              gap: 8,
              color: 'var(--color-text-muted)',
              marginBottom: 4,
              padding: collapsed ? '7px 8px' : '7px 10px',
            }}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut size={14} style={{ flexShrink: 0 }} />
            {!collapsed && <span style={{ fontSize: 12.5 }}>Keluar</span>}
          </button>
        )}

        {/* Collapse toggle */}
        <button
          onClick={() => { setCollapsed(!collapsed); setLogoutConfirm(false); }}
          className="btn btn-ghost btn-sm"
          style={{ width: '100%', justifyContent: collapsed ? 'center' : 'flex-end' }}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight size={14} />
          ) : (
            <>
              <ChevronLeft size={14} />
              <span style={{ fontSize: 11.5, color: 'var(--color-text-muted)' }}>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
