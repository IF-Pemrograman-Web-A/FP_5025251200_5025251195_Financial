import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, setSession } from '../lib/api';
import { Field } from '../components/ui';

export default function Login() {
  const nav = useNavigate();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState({}); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setBusy(true); setErr({}); setMsg('');
    try {
      const r = await api(`/auth/${mode}`, { method: 'POST', body: f });
      setSession(r.token, r.user); nav('/');
    } catch (x) { setErr(x.errors || {}); setMsg(x.message); } finally { setBusy(false); }
  }

  return (
    <main className="mx-auto mt-10 max-w-sm p-4">
      <h1 className="mb-1 text-2xl font-extrabold text-brand-700">DompetKu</h1>
      <p className="mb-4 text-sm text-slate-500">Satu akun, banyak dompet.</p>
      <form onSubmit={submit} className="card" noValidate>
        {mode === 'register' && <Field id="name" label="Nama" error={err.name}><input id="name" className="input" value={f.name} onChange={set('name')} autoComplete="name" /></Field>}
        <Field id="email" label="Email" error={err.email}><input id="email" type="email" className="input" value={f.email} onChange={set('email')} autoComplete="email" /></Field>
        <Field id="password" label="Password" error={err.password}><input id="password" type="password" className="input" value={f.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></Field>
        {msg && !Object.keys(err).length && <p role="alert" className="mb-3 text-sm text-rose-600">{msg}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Memproses…' : mode === 'login' ? 'Masuk' : 'Daftar'}</button>
        <button type="button" className="mt-3 w-full text-sm text-brand-700 underline" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErr({}); setMsg(''); }}>
          {mode === 'login' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}
        </button>
        <p className="mt-3 text-center text-xs text-slate-400">Demo: demo@example.com / password</p>
      </form>
    </main>
  );
}
