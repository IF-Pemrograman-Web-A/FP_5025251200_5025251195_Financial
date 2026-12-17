import { useEffect, useRef } from 'react';

export function Modal({ open, onClose, title, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="modal-title"
      className="w-[92vw] max-w-lg rounded-2xl p-0 backdrop:bg-black/40">
      <div className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="modal-title" className="text-lg font-bold">{title}</h2>
          <button type="button" className="btn-ghost" onClick={onClose} aria-label="Tutup">✕</button>
        </div>
        {open && children}
      </div>
    </dialog>
  );
}

export function Field({ label, error, children, id }) {
  return (
    <div className="mb-3">
      <label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>
      {children}
      {error && <p id={`${id}-err`} role="alert" className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export const Spinner = ({ label = 'Memuat…' }) => (
  <div role="status" aria-live="polite" className="p-6 text-center text-sm text-slate-500">
    <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-brand-600 border-t-transparent align-middle" />{label}
  </div>
);

export function Toast({ toast }) {
  if (!toast) return null;
  const color = toast.kind === 'error' ? 'bg-rose-600' : 'bg-emerald-600';
  return <div role="status" aria-live="polite" className={`fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-xl px-4 py-2 text-sm text-white shadow-lg md:bottom-6 ${color}`}>{toast.msg}</div>;
}

export function ConfirmDialog({ open, text, onYes, onNo }) {
  return (
    <Modal open={open} onClose={onNo} title="Konfirmasi">
      <p className="mb-4 text-sm">{text}</p>
      <div className="flex justify-end gap-2">
        <button className="btn-ghost" onClick={onNo}>Batal</button>
        <button className="btn-danger" onClick={onYes}>Ya, hapus</button>
      </div>
    </Modal>
  );
}
