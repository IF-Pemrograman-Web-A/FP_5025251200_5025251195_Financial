import { useEffect, useState, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { api, createTransaction, updateTransaction, fetchReceiptUrl } from '../lib/api';
import { formatRupiah } from '../lib/utils';
import { Modal, ConfirmDialog, Spinner } from '../components/ui';
import TransactionForm from '../components/TransactionForm';

export default function Transactions() {
  const { flash } = useOutletContext();
  const [rows, setRows] = useState([]); const [wallets, setWallets] = useState([]); const [cats, setCats] = useState([]);
  const [filter, setFilter] = useState({ wallet_id: '', type: '', from: '', to: '' });
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState(null); // null | {} (baru) | row
  const [del, setDel] = useState(null);
  const [img, setImg] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams(Object.entries(filter).filter(([, v]) => v)).toString();
      const [t, w, c] = await Promise.all([api(`/transactions?${qs}`), api('/wallets'), api('/categories')]);
      setRows(t); setWallets(w); setCats(c);
    } catch (e) { flash(e.message, 'error'); } finally { setLoading(false); }
  }, [filter, flash]);
  useEffect(() => { load(); window.addEventListener('data-changed', load); return () => window.removeEventListener('data-changed', load); }, [load]);

  async function save(f, file) {
    const fields = { type: f.type, amount: f.amount, trx_date: f.trx_date, wallet_id: f.wallet_id, category_id: f.category_id, note: f.note || '' };
    if (edit?.id) await updateTransaction(edit.id, fields, file);
    else {
      const r = await createTransaction(fields, file);
      if (r.queued) { flash('Offline: transaksi disimpan di perangkat'); window.dispatchEvent(new Event('queue-changed')); }
    }
    setEdit(null); flash('Transaksi tersimpan'); load();
  }
  async function remove() {
    try { await api(`/transactions/${del.id}`, { method: 'DELETE' }); flash('Transaksi dihapus'); setDel(null); load(); }
    catch (e) { flash(e.message, 'error'); }
  }
  async function showReceipt(id) { try { setImg(await fetchReceiptUrl(id)); } catch (e) { flash(e.message, 'error'); } }
  const f = (k) => (e) => setFilter({ ...filter, [k]: e.target.value });

  return (
    <div>
      <div className="mb-3 flex items-center justify-between"><h1 className="text-xl font-bold">Transaksi</h1><button className="btn-primary" onClick={() => setEdit({})}>+ Tambah</button></div>
      <div className="card mb-3 grid gap-2 sm:grid-cols-4">
        <div><label htmlFor="fw" className="text-xs">Dompet</label><select id="fw" className="input" value={filter.wallet_id} onChange={f('wallet_id')}><option value="">Semua</option>{wallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></div>
        <div><label htmlFor="ft" className="text-xs">Jenis</label><select id="ft" className="input" value={filter.type} onChange={f('type')}><option value="">Semua</option><option value="income">Pemasukan</option><option value="expense">Pengeluaran</option></select></div>
        <div><label htmlFor="ff" className="text-xs">Dari</label><input id="ff" type="date" className="input" value={filter.from} onChange={f('from')} /></div>
        <div><label htmlFor="fto" className="text-xs">Sampai</label><input id="fto" type="date" className="input" value={filter.to} onChange={f('to')} /></div>
      </div>

      {loading ? <Spinner /> : rows.length === 0 ? <p className="card text-center text-sm text-slate-500">Belum ada transaksi.</p> : (
        <ul className="space-y-2">
          {rows.map((t) => (
            <li key={t.id} className="card flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-semibold">{t.category_name} <span className="font-normal text-slate-500">· {t.wallet_name}</span></p>
                <p className="truncate text-xs text-slate-500">{t.trx_date}{t.note ? ` · ${t.note}` : ''}</p>
              </div>
              <div className="text-right">
                <p className={`font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>{t.type === 'income' ? '+' : '−'}{formatRupiah(t.amount)}</p>
                <div className="mt-1 flex justify-end gap-1 text-xs">
                  {t.receipt_path && <button className="btn-ghost !px-2 !py-1" onClick={() => showReceipt(t.id)}>Struk</button>}
                  <button className="btn-ghost !px-2 !py-1" onClick={() => setEdit(t)} aria-label={`Ubah transaksi ${t.category_name} ${t.trx_date}`}>Ubah</button>
                  <button className="btn-ghost !px-2 !py-1 text-rose-600" onClick={() => setDel(t)} aria-label={`Hapus transaksi ${t.category_name} ${t.trx_date}`}>Hapus</button>
                </div>
              </div>
            </li>))}
        </ul>)}

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'Ubah transaksi' : 'Tambah transaksi'}>
        {edit && <TransactionForm wallets={wallets} categories={cats} initial={edit.id ? { ...edit, note: edit.note || '' } : undefined} onSubmit={save} onCancel={() => setEdit(null)} />}
      </Modal>
      <ConfirmDialog open={!!del} text="Hapus transaksi ini? Saldo dompet akan menyesuaikan." onYes={remove} onNo={() => setDel(null)} />
      <Modal open={!!img} onClose={() => { URL.revokeObjectURL(img); setImg(null); }} title="Foto struk">{img && <img src={img} alt="Foto struk transaksi" className="w-full rounded-lg" />}</Modal>
    </div>
  );
}
