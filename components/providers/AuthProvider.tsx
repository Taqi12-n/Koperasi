'use client';

import { createContext, useContext, useEffect, useSyncExternalStore, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { logout as apiLogout } from '@/lib/api/auth';
import { getToken, setToken, subscribe } from '@/lib/session';

interface AuthContextValue {
  isAuthenticated: boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  isAuthenticated: false,
  logout: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

/**
 * Hanya mengatur tampilan. Perlindungan data yang sebenarnya ada di backend,
 * yang menolak setiap permintaan tanpa token yang sah.
 */
export default function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  // undefined = masih dirender di server, sesi belum bisa dibaca
  const token = useSyncExternalStore<string | null | undefined>(subscribe, getToken, () => undefined);
  const isLoginPage = pathname === '/login';

  useEffect(() => {
    if (token === null) {
      queryClient.clear();
      if (!isLoginPage) router.replace('/login');
    }
    if (token && isLoginPage) router.replace('/');
  }, [token, isLoginPage, router, queryClient]);

  const logout = () => {
    apiLogout()
      .catch(() => {}) // token tetap dihapus dari browser walaupun server tidak terjangkau
      .finally(() => setToken(null));
  };

  if (token === undefined) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0F172A',
        }}
      >
        <div style={{
          width: 36, height: 36,
          border: '3px solid rgba(37,99,235,0.2)',
          borderTopColor: '#2563EB',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // Pengalihan halaman sedang berjalan
  if (!token && !isLoginPage) return null;

  return (
    <AuthContext.Provider value={{ isAuthenticated: Boolean(token), logout }}>
      {children}
    </AuthContext.Provider>
  );
}
