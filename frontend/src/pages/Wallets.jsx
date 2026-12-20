import SimpleCrud from '../components/SimpleCrud';
import { formatRupiah } from '../lib/utils';

const TYPES = { cash: 'Tunai', bank: 'Bank', ewallet: 'E-wallet' };
export default function Wallets() {
  return (
    <SimpleCrud title="Dompet" path="/wallets" empty="Belum ada dompet."
      fields={[
        { key: 'name', label: 'Nama dompet (mis. BCA, GoPay)' },
        { key: 'type', label: 'Jenis', default: 'cash', options: Object.entries(TYPES) },
        { key: 'initial_balance', label: 'Saldo awal (Rp)', type: 'number', default: 0 },
      ]}
      validate={(f) => ({ ...(f.name?.trim() ? {} : { name: 'Nama wajib diisi' }), ...(f.initial_balance !== '' && isNaN(f.initial_balance) ? { initial_balance: 'Harus angka' } : {}) })}
      renderItem={(w) => (<><p className="font-semibold">{w.name} <span className="text-xs font-normal text-slate-500">{TYPES[w.type]}</span></p><p className="text-sm text-brand-700">Saldo: {formatRupiah(w.balance ?? w.initial_balance)}</p></>)} />
  );
}
