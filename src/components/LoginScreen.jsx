import React, { useState } from 'react';

// SHA-256 hash of default password (never stored in plaintext)
const DEFAULT_EMAIL = 'sajid@vebbly.in';
const DEFAULT_PASS_HASH = '005d113228857c5e84dd50da9778afda417feec210b83fad6516b44e05cd91d5';

async function sha256(text) {
  const buf = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export default function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState(DEFAULT_EMAIL);
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const hash = await sha256(password);
      const customHash = localStorage.getItem('vebbly_pass_hash_v1');
      const expected = customHash || DEFAULT_PASS_HASH;
      if (email.trim().toLowerCase() === DEFAULT_EMAIL && hash === expected) {
        onLogin(remember);
      } else {
        setError('Invalid email or password.');
      }
    } catch {
      setError('Unable to verify credentials in this browser.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: 20,
        background: 'linear-gradient(135deg, #0b1120 0%, #0f2744 55%, #163b66 100%)',
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          width: '100%',
          maxWidth: 400,
          background: '#ffffff',
          borderRadius: 16,
          padding: '32px 28px',
          boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 6 }}>
          <img
            src="./assets/vebbly-logo-dark.png"
            alt="VEBBLY"
            style={{ height: 34, width: 'auto', margin: '0 auto 10px' }}
          />
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#0f172a' }}>
            Admin CRM Sign In
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 12.5, color: '#64748b' }}>
            WhatsApp Lead Hub · Protected Access
          </p>
        </div>

        {error && (
          <div
            style={{
              background: '#fee2e2',
              color: '#991b1b',
              border: '1px solid #fca5a5',
              borderRadius: 9,
              padding: '9px 12px',
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            {error}
          </div>
        )}

        <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, fontWeight: 600 }}>
          Email Address
          <input
            type="email"
            className="search-input"
            style={{ maxWidth: '100%' }}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12.5, fontWeight: 600 }}>
          Password
          <input
            type="password"
            className="search-input"
            style={{ maxWidth: '100%' }}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
            autoFocus
          />
        </label>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12.5, color: '#475569', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            style={{ accentColor: '#16a34a' }}
          />
          Keep me signed in on this device
        </label>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
          style={{ width: '100%', padding: '11px 16px', fontSize: 13.5, marginTop: 4 }}
        >
          {loading ? 'Verifying...' : 'Sign In'}
        </button>

        <p style={{ margin: '6px 0 0', textAlign: 'center', fontSize: 11.5, color: '#94a3b8' }}>
          © {new Date().getFullYear()} VEBBLY® (vebbly.in)
        </p>
      </form>
    </div>
  );
}
