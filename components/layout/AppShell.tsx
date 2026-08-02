'use client';

import { useState } from 'react';
import Sidebar from './Sidebar';
import ToastProvider from '@/components/ui/ToastProvider';
import { Menu, Building2 } from 'lucide-react';

interface AppShellProps {
  children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--color-bg)' }}>
      {/* Mobile overlay */}
      <div
        className={`mobile-sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <Sidebar onClose={() => setSidebarOpen(false)} isOpen={sidebarOpen} />

      <main
        style={{
          flex: 1,
          overflow: 'auto',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Mobile top bar */}
        <div className="mobile-topbar">
          <button
            onClick={() => setSidebarOpen(true)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 6,
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              color: 'var(--color-text)',
            }}
            aria-label="Buka menu"
          >
            <Menu size={20} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: 7,
                background: 'linear-gradient(135deg, var(--color-primary), #1D4ED8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Building2 size={12} color="#fff" strokeWidth={2.5} />
            </div>
            <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--color-text)' }}>
              KSP Admin
            </span>
          </div>

          {/* Spacer */}
          <div style={{ width: 32 }} />
        </div>

        {children}
      </main>

      <ToastProvider />
    </div>
  );
}
