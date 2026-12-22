'use client';

import { createContext, useContext, useEffect, useSyncExternalStore, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { RingsMark } from '@/components/brand/Rings';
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
      <div className="field boot" role="status" aria-label="Memuat">
        <RingsMark size={48} />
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
