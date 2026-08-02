'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';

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

export default function AuthProvider({ children }: { children: ReactNode }) {
  const router   = useRouter();
  const pathname = usePathname();
  const [checked, setChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const auth = sessionStorage.getItem('ksp_auth') === 'true';
    setIsAuthenticated(auth);
    setChecked(true);

    if (!auth && pathname !== '/login') {
      router.replace('/login');
    }
    if (auth && pathname === '/login') {
      router.replace('/');
    }
  }, [pathname, router]);

  const logout = () => {
    sessionStorage.removeItem('ksp_auth');
    setIsAuthenticated(false);
    router.replace('/login');
  };

  // Sementara hide konten saat masih mengecek auth
  if (!checked) {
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

  // Jika belum login dan bukan di halaman login, tampilkan blank (router redirect sedang bekerja)
  if (!isAuthenticated && pathname !== '/login') {
    return null;
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
