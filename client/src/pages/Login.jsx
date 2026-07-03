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
      const res = await axios.post('http://localhost:4000/api/auth/login', {
        username,
        password,
      });
      // Save the token so we can use it for future requests
      sessionStorage.setItem('token', res.data.token);
      sessionStorage.setItem('username', res.data.username);
      onLoginSuccess();
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        setError('Could not reach the server. Is it running?');
      }
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#1F4B4C',
    }}>
      <div style={{
        background: 'white',
        padding: '32px',
        borderRadius: '12px',
        width: '340px',
      }}>
        <h2 style={{ marginTop: 0 }}>Sadguru Drapery</h2>
        <p style={{ color: '#666', marginTop: '-8px' }}>Owner login</p>

        {error && <p style={{ color: 'red', fontSize: '14px' }}>{error}</p>}

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px' }}>Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '13px', marginBottom: '4px' }}>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
          />
        </div>

        <button
          onClick={handleLogin}
          style={{
            width: '100%',
            padding: '10px',
            background: '#1F4B4C',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
          }}
        >
          Log in
        </button>
      </div>
    </div>
  );
}

export default Login;