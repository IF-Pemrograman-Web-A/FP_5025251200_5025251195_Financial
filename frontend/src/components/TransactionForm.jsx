import { useState, useEffect } from 'react';
import { Field } from './ui';
import { validateTransaction, validateReceipt, today } from '../lib/utils';

export default function TransactionForm({ wallets, categories, initial, onSubmit, onCancel }) {
  const [f, setF] = useState(initial || { type: 'expense', amount: '', trx_date: today(), wallet_id: '', category_id: '', note: '' });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const cats = categories.filter((c) => c.type === f.type);

  useEffect(() => { if (!file) return setPreview(null); const u = URL.createObjectURL(file); setPreview(u); return () => URL.revokeObjectURL(u); }, [file]);

  function pick(e) {
    const x = e.target.files[0]; const m = validateReceipt(x);
    if (m) { setErr({ ...err, receipt: m }); e.target.value = ''; return setFile(null); }
    setErr({ ...err, receipt: null }); setFile(x || null);
  }
  async function submit(e) {
    e.preventDefault();
    const v = validateTransaction(f); if (Object.keys(v).length) return setErr(v);
    setBusy(true);
    try { await onSubmit(f, file); } catch (x) { setErr(x.errors || { form: x.message }); } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} noValidate>
      <fieldset className="mb-3"><legend className="mb-1 text-sm font-medium">Jenis</legend>
        <div className="flex gap-2">
          {[['expense', 'Pengeluaran'], ['income', 'Pemasukan']].map(([k, l]) => (
            <label key={k} className={`flex-1 cursor-pointer rounded-xl border px-3 py-2 text-center text-sm font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-2 ${f.type === k ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-300'}`}>
              <input type="radio" name="type" value={k} checked={f.type === k} onChange={() => setF({ ...f, type: k, category_id: '' })} className="sr-only" />{l}
            </label>))}
        </div>
      </fieldset>
      <Field id="amount" label="Nominal (Rp)" error={err.amount}><input id="amount" type="number" min="1" inputMode="numeric" className="input" value={f.amount} onChange={set('amount')} aria-describedby="amount-err" /></Field>
      <Field id="date" label="Tanggal" error={err.trx_date}><input id="date" type="date" className="input" value={f.trx_date} onChange={set('trx_date')} /></Field>
      <Field id="wallet" label="Dompet" error={err.wallet_id}>
        <select id="wallet" className="input" value={f.wallet_id} onChange={set('wallet_id')}><option value="">Pilih dompet</option>{wallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></Field>
      <Field id="cat" label="Kategori" error={err.category_id}>
        <select id="cat" className="input" value={f.category_id} onChange={set('category_id')}><option value="">Pilih kategori</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
      <Field id="note" label="Catatan (opsional)" error={err.note}><input id="note" className="input" maxLength={255} value={f.note || ''} onChange={set('note')} /></Field>
      <Field id="receipt" label="Foto struk (JPG/PNG/WEBP, maks 2MB)" error={err.receipt}>
        <input id="receipt" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={pick} className="block w-full text-sm" />
        {preview && <img src={preview} alt="Pratinjau struk yang dipilih" className="mt-2 max-h-40 rounded-lg" />}
      </Field>
      {err.form && <p role="alert" className="mb-2 text-sm text-rose-600">{err.form}</p>}
      <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onCancel}>Batal</button><button className="btn-primary" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button></div>
    </form>
  );
}
