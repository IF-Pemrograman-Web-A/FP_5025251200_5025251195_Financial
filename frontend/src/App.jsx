import { useEffect, useState, useCallback } from 'react';
import { Routes, Route, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { getToken, getUser, clearSession, syncQueue, queuedCount } from './lib/api';
import { Toast } from './components/ui';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Wallets from './pages/Wallets';
import Categories from './pages/Categories';

const Private = ({ children }) => (getToken() ? children : <Navigate to="/login" replace />);

function Layout() {
  const nav = useNavigate();
  const [online, setOnline] = useState(navigator.onLine);
  const [pending, setPending] = useState(0);
  const [toast, setToast] = useState(null);
  const flash = useCallback((msg, kind = 'ok') => { setToast({ msg, kind }); setTimeout(() => setToast(null), 3000); }, []);

  useEffect(() => {
    const refresh = () => queuedCount().then(setPending);
    const on = async () => {
      setOnline(true);
      const n = await syncQueue();
      if (n) { flash(`${n} transaksi offline berhasil disinkronkan`); window.dispatchEvent(new Event('data-changed')); }
      refresh();
    };
    const off = () => setOnline(false);
    window.addEventListener('online', on); window.addEventListener('offline', off);
    window.addEventListener('queue-changed', refresh);
    refresh(); if (navigator.onLine) on();
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); window.removeEventListener('queue-changed', refresh); };
  }, [flash]);

  const links = [['/', 'Beranda'], ['/transactions', 'Transaksi'], ['/wallets', 'Dompet'], ['/categories', 'Kategori']];
  const cls = ({ isActive }) => `rounded-xl px-3 py-2 text-sm font-semibold ${isActive ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-200'}`;

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:bg-white focus:p-2">Lewati ke konten</a>
      <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <span className="text-lg font-extrabold text-brand-700">DompetKu</span>
          <nav aria-label="Navigasi utama" className="hidden gap-1 md:flex">{links.map(([to, l]) => <NavLink key={to} to={to} end={to === '/'} className={cls}>{l}</NavLink>)}</nav>
          <div className="flex items-center gap-2 text-sm">
            <span className="hidden sm:inline">{getUser()?.name}</span>
            <button className="btn-ghost" onClick={() => { clearSession(); nav('/login'); }}>Keluar</button>
          </div>
        </div>
        {(!online || pending > 0) && (
          <div role="status" className="bg-amber-100 px-4 py-1 text-center text-xs text-amber-900">
            {!online ? 'Mode offline — transaksi baru disimpan di perangkat' : ''}{pending > 0 ? ` · ${pending} menunggu sinkronisasi` : ''}
          </div>
        )}
      </header>
      <main id="main" className="mx-auto max-w-5xl p-4"><Outlet context={{ flash, online }} /></main>
      <nav aria-label="Navigasi bawah" className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t bg-white p-2 md:hidden">
        {links.map(([to, l]) => <NavLink key={to} to={to} end={to === '/'} className={cls}>{l}</NavLink>)}
      </nav>
      <Toast toast={toast} />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Private><Layout /></Private>}>
        <Route index element={<Dashboard />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="wallets" element={<Wallets />} />
        <Route path="categories" element={<Categories />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
