import SimpleCrud from '../components/SimpleCrud';

export default function Categories() {
  return (
    <SimpleCrud title="Kategori" path="/categories" empty="Belum ada kategori."
      fields={[
        { key: 'name', label: 'Nama kategori' },
        { key: 'type', label: 'Jenis', default: 'expense', options: [['expense', 'Pengeluaran'], ['income', 'Pemasukan']] },
      ]}
      validate={(f) => (f.name?.trim() ? {} : { name: 'Nama wajib diisi' })}
      renderItem={(c) => (<><p className="font-semibold">{c.name}</p><p className="text-xs text-slate-500">{c.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</p></>)} />
  );
}
