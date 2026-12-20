import { useEffect, useState, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { api } from '../lib/api';
import { Modal, ConfirmDialog, Field, Spinner } from './ui';

/** CRUD generik untuk dompet & kategori. `fields` mendefinisikan form, `renderItem` tampilan baris. */
export default function SimpleCrud({ title, path, fields, empty, renderItem, validate }) {
  const { flash } = useOutletContext();
  const [rows, setRows] = useState([]); const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState(null); const [form, setForm] = useState({}); const [err, setErr] = useState({}); const [del, setDel] = useState(null);

  const load = useCallback(async () => {
    try { setRows(await api(path)); } catch (e) { flash(e.message, 'error'); } finally { setLoading(false); }
  }, [path, flash]);
  useEffect(() => { load(); }, [load]);

  const open = (row) => { setEdit(row); setForm(row.id ? row : Object.fromEntries(fields.map((f) => [f.key, f.default ?? '']))); setErr({}); };
  async function save(e) {
    e.preventDefault();
    const v = validate(form); if (Object.keys(v).length) return setErr(v);
    try {
      await api(edit.id ? `${path}/${edit.id}` : path, { method: edit.id ? 'PUT' : 'POST', body: form });
      flash('Tersimpan'); setEdit(null); load(); window.dispatchEvent(new Event('data-changed'));
    } catch (x) { setErr(x.errors || { form: x.message }); }
  }
  async function remove() {
    try { await api(`${path}/${del.id}`, { method: 'DELETE' }); flash('Dihapus'); setDel(null); load(); window.dispatchEvent(new Event('data-changed')); }
    catch (x) { flash(x.message, 'error'); setDel(null); }
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between"><h1 className="text-xl font-bold">{title}</h1><button className="btn-primary" onClick={() => open({})}>+ Tambah</button></div>
      {loading ? <Spinner /> : rows.length === 0 ? <p className="card text-center text-sm text-slate-500">{empty}</p> : (
        <ul className="grid gap-2 sm:grid-cols-2">{rows.map((r) => (
          <li key={r.id} className="card flex items-center justify-between">
            <div>{renderItem(r)}</div>
            <div className="flex gap-1"><button className="btn-ghost !px-2 !py-1" onClick={() => open(r)} aria-label={`Ubah ${r.name}`}>Ubah</button>
              <button className="btn-ghost !px-2 !py-1 text-rose-600" onClick={() => setDel(r)} aria-label={`Hapus ${r.name}`}>Hapus</button></div>
          </li>))}</ul>)}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? `Ubah ${title}` : `Tambah ${title}`}>
        <form onSubmit={save} noValidate>
          {fields.map((f) => (
            <Field key={f.key} id={`f-${f.key}`} label={f.label} error={err[f.key]}>
              {f.options ? <select id={`f-${f.key}`} className="input" value={form[f.key] ?? ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}>{f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                : <input id={`f-${f.key}`} type={f.type || 'text'} className="input" value={form[f.key] ?? ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />}
            </Field>))}
          {err.form && <p role="alert" className="mb-2 text-sm text-rose-600">{err.form}</p>}
          <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => setEdit(null)}>Batal</button><button className="btn-primary">Simpan</button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!del} text={`Hapus "${del?.name}"?`} onYes={remove} onNo={() => setDel(null)} />
    </div>
  );
}
