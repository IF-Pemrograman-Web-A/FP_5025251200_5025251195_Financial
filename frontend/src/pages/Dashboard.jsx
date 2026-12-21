import { useEffect, useState, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Legend } from 'recharts';
import { api } from '../lib/api';
import { formatRupiah, currentMonth, categoryChartData, PALETTE } from '../lib/utils';
import { Spinner } from '../components/ui';

export default function Dashboard() {
  const { flash } = useOutletContext();
  const [month, setMonth] = useState(currentMonth());
  const [walletId, setWalletId] = useState('');
  const [wallets, setWallets] = useState([]);
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('expense');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [w, s] = await Promise.all([api('/wallets'), api(`/summary?month=${month}${walletId ? `&wallet_id=${walletId}` : ''}`)]);
      setWallets(w); setData(s);
    } catch (e) { flash(e.message, 'error'); } finally { setLoading(false); }
  }, [month, walletId, flash]);

  useEffect(() => { load(); window.addEventListener('data-changed', load); return () => window.removeEventListener('data-changed', load); }, [load]);

  if (loading && !data) return <Spinner />;
  if (!data) return <p className="p-6 text-center text-sm">Data belum tersedia.</p>;
  const pie = categoryChartData(data.by_category, tab);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div><label htmlFor="m" className="block text-xs font-medium">Bulan</label><input id="m" type="month" className="input" value={month} onChange={(e) => setMonth(e.target.value)} /></div>
        <div><label htmlFor="w" className="block text-xs font-medium">Dompet</label>
          <select id="w" className="input" value={walletId} onChange={(e) => setWalletId(e.target.value)}>
            <option value="">Semua dompet</option>{wallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select></div>
      </div>

      <section aria-label="Ringkasan" className="grid gap-3 sm:grid-cols-3">
        <div className="card bg-gradient-to-br from-brand-500 to-brand-700 text-white ring-0"><p className="text-xs opacity-80">Total saldo</p><p className="text-2xl font-extrabold">{formatRupiah(data.total_balance)}</p></div>
        <div className="card"><p className="text-xs text-slate-500">Pemasukan bulan ini</p><p className="text-xl font-bold text-emerald-600">{formatRupiah(data.income)}</p></div>
        <div className="card"><p className="text-xs text-slate-500">Pengeluaran bulan ini</p><p className="text-xl font-bold text-rose-600">{formatRupiah(data.expense)}</p></div>
      </section>

      <section className="card" aria-label="Grafik per kategori">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-bold">Per kategori</h2>
          <div role="tablist" aria-label="Tipe" className="flex gap-1">
            {[['expense', 'Pengeluaran'], ['income', 'Pemasukan']].map(([k, l]) => (
              <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={tab === k ? 'btn-primary' : 'btn-ghost'}>{l}</button>))}
          </div>
        </div>
        {pie.length === 0 ? <p className="py-8 text-center text-sm text-slate-500">Belum ada data bulan ini.</p> : (
          <>
            <div className="h-64" role="img" aria-label={`Diagram lingkaran ${tab === 'expense' ? 'pengeluaran' : 'pemasukan'} per kategori`}>
              <ResponsiveContainer><PieChart><Pie data={pie} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="85%">
                {pie.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}</Pie><Tooltip formatter={(v) => formatRupiah(v)} /></PieChart></ResponsiveContainer>
            </div>
            <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
              {pie.map((p, i) => <li key={p.name} className="flex justify-between"><span><span aria-hidden className="mr-2 inline-block h-3 w-3 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />{p.name}</span><span>{formatRupiah(p.value)}</span></li>)}
            </ul>
          </>)}
      </section>

      <section className="card" aria-label="Grafik per bulan">
        <h2 className="mb-2 font-bold">Per bulan (6 bulan terakhir)</h2>
        <div className="h-64" role="img" aria-label="Diagram batang pemasukan dan pengeluaran per bulan">
          <ResponsiveContainer><BarChart data={data.by_month.map((m) => ({ ...m, income: +m.income, expense: +m.expense }))}>
            <XAxis dataKey="month" /><YAxis tickFormatter={(v) => `${v / 1000}rb`} /><Tooltip formatter={(v) => formatRupiah(v)} /><Legend />
            <Bar dataKey="income" name="Pemasukan" fill="#22c55e" /><Bar dataKey="expense" name="Pengeluaran" fill="#f43f5e" /></BarChart></ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
