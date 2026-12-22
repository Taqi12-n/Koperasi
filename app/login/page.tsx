'use client';

import { useState, FormEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { FieldShapes, GlassRings } from '@/components/brand/Rings';
import { login } from '@/lib/api/auth';
import { setToken } from '@/lib/session';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      setToken(await login(username.trim(), password)); // AuthProvider mengarahkan ke dashboard
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  };

  return (
    <main className="field login">
      <FieldShapes />
      <div className="login-inner">
        <GlassRings size={176} />
        <h1>Koperasi Al-Islam</h1>
        <p>Masuk untuk mencatat simpanan, pinjaman, dan kas anggota.</p>

        <form onSubmit={handleSubmit} className="form glass panel-pad">
          <div>
            <label className="field-label" htmlFor="login-username">Username</label>
            <input
              id="login-username"
              className="input"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              value={username}
              onChange={(e) => { setUsername(e.target.value); setError(''); }}
              required
            />
          </div>

          <div>
            <label className="field-label" htmlFor="login-password">Password</label>
            <div className="password">
              <input
                id="login-password"
                className="input"
                type={showPass ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                required
              />
              <button type="button" onClick={() => setShowPass((s) => !s)} aria-label={showPass ? 'Sembunyikan password' : 'Tampilkan password'}>
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && <div className="alert" role="alert">{error}</div>}

          <button id="login-submit" type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Memeriksa...' : 'Masuk'}
          </button>
        </form>
      </div>
    </main>
  );
}
