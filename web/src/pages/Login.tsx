import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export default function Login() {
  const [mode, setMode] = useState<'login'|'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string|undefined>();
  const nav = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(undefined);
    try {
      const body: any = { email, password };
      if (mode === 'signup') body.name = name || email.split('@')[0];
      const res = await fetch(`${API}/auth/${mode}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      localStorage.setItem('token', data.token);
      nav('/');
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div style={{ maxWidth: 420 }}>
      <h2>{mode === 'login' ? '로그인' : '회원가입'}</h2>
      <form onSubmit={submit} style={{ display: 'grid', gap: 8 }}>
        {mode === 'signup' && (
          <input placeholder="이름" value={name} onChange={e=>setName(e.target.value)} />
        )}
        <input placeholder="이메일" value={email} onChange={e=>setEmail(e.target.value)} />
        <input placeholder="비밀번호" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button type="submit">{mode === 'login' ? '로그인' : '가입하기'}</button>
        {error && <div style={{ color: 'crimson' }}>{error}</div>}
      </form>
      <button onClick={()=>setMode(mode==='login'?'signup':'login')} style={{ marginTop: 8 }}>
        {mode === 'login' ? '계정이 없나요? 회원가입' : '이미 계정이 있나요? 로그인'}
      </button>
    </div>
  );
}

