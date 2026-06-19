import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { toast } from 'sonner';
import { clientsService } from '../services/clientsService';
import Modal from '../components/Modal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { brl, fmtDate, todayIso } from '../lib/format';

const VERSIONS = ['3.6', '4.0.2', '4.5.4'];
const PLANS = ['mensal', 'semanal', 'personalizado'];
const STATUS_TONE = {
  ativo:     'bg-success/15 text-success',
  vencendo:  'bg-warning/15 text-warning',
  atrasado:  'bg-danger/15 text-danger',
  inativo:   'bg-surface2 text-muted',
};

export default function Clients() {
  const [data, setData]   = useState({ data: [], total: 0 });
  const [filters, setFilters] = useState({ search: '', version: '', status: '', page: 1, limit: 20 });
  const [open, setOpen]   = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const load = () => clientsService.list(filters).then(setData).catch(() => toast.error('Erro ao carregar'));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [JSON.stringify(filters)]);

  const totalPages = Math.max(1, Math.ceil(data.total / filters.limit));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Clientes</h1>
          <p className="text-muted text-sm">{data.total} clientes cadastrados</p>
        </div>
        <button className="btn-primary" onClick={() => { setEditing(null); setOpen(true); }}>
          <Plus size={16} /> Novo cliente
        </button>
      </div>

      <div className="card grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="sm:col-span-2 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input pl-9" placeholder="Buscar nome, e-mail, telefone…"
            value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value, page: 1 }))} />
        </div>
        <select className="input" value={filters.version} onChange={e => setFilters(f => ({ ...f, version: e.target.value, page: 1 }))}>
          <option value="">Todas as versões</option>
          {VERSIONS.map(v => <option key={v} value={v}>{v}</option>)}
        </select>
        <select className="input" value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value, page: 1 }))}>
          <option value="">Todos os status</option>
          <option value="ativo">Ativo</option>
          <option value="vencendo">Vencendo</option>
          <option value="atrasado">Atrasado</option>
          <option value="inativo">Inativo</option>
        </select>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="table">
          <thead>
            <tr>
              <th>Nome</th><th>Contato</th><th>Versão</th><th>Plano</th>
              <th>Valor</th><th>Vencimento</th><th>Status</th><th className="text-right pr-4">Ações</th>
            </tr>
          </thead>
          <tbody>
            {data.data.map(c => (
              <tr key={c.id}>
                <td>
                  <div className="font-medium">{c.name}</div>
                  {c.notes && <div className="text-xs text-muted truncate max-w-[220px]">{c.notes}</div>}
                </td>
                <td>
                  <div className="text-sm">{c.phone}</div>
                  <div className="text-xs text-muted">{c.email || '—'}</div>
                </td>
                <td>{c.software_version}</td>
                <td className="capitalize">{c.plan_type}</td>
                <td>{brl(c.price)}</td>
                <td>{fmtDate(c.due_date)}</td>
                <td><span className={`badge ${STATUS_TONE[c.status] || ''}`}>{c.status}</span></td>
                <td className="text-right pr-4 whitespace-nowrap">
                  <button className="btn-ghost p-2" onClick={() => { setEditing(c); setOpen(true); }}><Pencil size={16} /></button>
                  <button className="btn-ghost p-2 text-danger" onClick={() => setConfirm(c)}><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {data.data.length === 0 && (
              <tr><td colSpan={8} className="text-center text-muted py-10">Nenhum cliente encontrado</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center text-sm">
        <span className="text-muted">Página {filters.page} de {totalPages}</span>
        <div className="flex gap-2">
          <button className="btn-ghost" disabled={filters.page <= 1}
            onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}>Anterior</button>
          <button className="btn-ghost" disabled={filters.page >= totalPages}
            onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}>Próxima</button>
        </div>
      </div>

      <ClientForm open={open} onClose={() => setOpen(false)} editing={editing} onSaved={load} />

      <ConfirmDialog open={!!confirm} title="Excluir cliente"
        message={`Tem certeza que deseja excluir "${confirm?.name}"? Esta ação não pode ser desfeita.`}
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          await clientsService.remove(confirm.id);
          toast.success('Cliente excluído');
          setConfirm(null); load();
        }} />
    </div>
  );
}

function ClientForm({ open, onClose, editing, onSaved }) {
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();
  useEffect(() => {
    reset(editing ? { ...editing, due_date: editing.due_date?.slice(0,10) } : {
      name:'', phone:'', email:'', software_version:'4.0.2', plan_type:'mensal',
      price: 250, due_date: todayIso(), status: 'ativo', notes: '',
    });
  }, [editing, reset, open]);

  const onSubmit = async (values) => {
    try {
      values.price = Number(values.price);
      if (editing) { await clientsService.update(editing.id, values); toast.success('Cliente atualizado'); }
      else { await clientsService.create(values); toast.success('Cliente criado'); }
      onClose(); onSaved();
    } catch (e) {
      toast.error(e?.response?.data?.error || 'Erro ao salvar');
    }
  };

  return (
    <Modal open={open} title={editing ? 'Editar cliente' : 'Novo cliente'} onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2"><label className="label">Nome</label><input className="input" {...register('name', { required: true })} /></div>
          <div><label className="label">WhatsApp</label><input className="input" {...register('phone', { required: true })} /></div>
          <div><label className="label">E-mail</label><input className="input" type="email" {...register('email')} /></div>
          <div>
            <label className="label">Versão</label>
            <select className="input" {...register('software_version')}>{VERSIONS.map(v=><option key={v}>{v}</option>)}</select>
          </div>
          <div>
            <label className="label">Plano</label>
            <select className="input" {...register('plan_type')}>{PLANS.map(p=><option key={p}>{p}</option>)}</select>
          </div>
          <div><label className="label">Valor (R$)</label><input className="input" type="number" step="0.01" {...register('price')} /></div>
          <div><label className="label">Vencimento</label><input className="input" type="date" {...register('due_date')} /></div>
          <div className="col-span-2">
            <label className="label">Status</label>
            <select className="input" {...register('status')}>
              <option value="ativo">Ativo</option><option value="vencendo">Vencendo</option>
              <option value="atrasado">Atrasado</option><option value="inativo">Inativo</option>
            </select>
          </div>
          <div className="col-span-2"><label className="label">Observações</label><textarea className="input" rows={3} {...register('notes')} /></div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
          <button disabled={isSubmitting} className="btn-primary">{isSubmitting ? 'Salvando…' : 'Salvar'}</button>
        </div>
      </form>
    </Modal>
  );
}
