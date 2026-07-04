import { useState } from 'react';
import axios from 'axios';

function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setError('');
    if (!username || !password) {
      setError('Please enter both username and password.');
      return;
    }
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/login`, { username, password });
      sessionStorage.setItem('token', res.data.token);
      sessionStorage.setItem('username', res.data.username);
      onLoginSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not reach the server. Is it running?');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(160deg, var(--teal-dark) 0%, var(--teal) 55%, #26605F 100%)',
      padding: '24px',
    }}>
      <div style={{
        background: 'white',
        width: '100%',
        maxWidth: '380px',
        borderRadius: '16px',
        padding: '36px 32px 32px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: '6px',
          background: 'repeating-linear-gradient(90deg, var(--marigold) 0 10px, var(--maroon) 10px 20px)',
        }} />

        <div style={{
          width: '44px', height: '44px', borderRadius: '50%',
          background: 'var(--marigold-soft)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', marginBottom: '14px',
          fontFamily: 'Fraunces, serif', fontWeight: 700, color: 'var(--maroon)', fontSize: '20px',
        }}>SD</div>

        <h1 style={{ fontSize: '24px', margin: '0 0 4px', color: 'var(--teal-dark)' }}>Sadguru Drapery</h1>
        <p style={{ margin: '0 0 24px', color: 'var(--ink-soft)', fontSize: '14px' }}>Owner login</p>

        {error && <p style={{ color: 'var(--overdue)', fontSize: '13px', marginTop: '-8px' }}>{error}</p>}

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink-soft)', marginBottom: '6px', fontWeight: 600 }}>
            Username
          </label>
          <input
            type="text" value={username} onChange={e => setUsername(e.target.value)}
            style={{ width: '100%', padding: '11px 13px', border: '1px solid var(--line)', borderRadius: '8px', fontSize: '15px', background: '#FBFBF9' }}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink-soft)', marginBottom: '6px', fontWeight: 600 }}>
            Password
          </label>
          <input
            type="password" value={password} onChange={e => setPassword(e.target.value)}
            style={{ width: '100%', padding: '11px 13px', border: '1px solid var(--line)', borderRadius: '8px', fontSize: '15px', background: '#FBFBF9' }}
          />
        </div>

        <button
          onClick={handleLogin}
          style={{ width: '100%', padding: '12px', border: 'none', borderRadius: '8px', background: 'var(--teal)', color: 'white', fontWeight: 600, fontSize: '15px' }}
        >
          Log in
        </button>
      </div>
    </div>
  );
}

export default Login;