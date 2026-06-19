import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import { toast } from 'sonner';
import { financeService } from '../services/financeService';
import Modal from '../components/Modal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import KpiCard from '../components/KpiCard.jsx';
import { brl, fmtDate, todayIso } from '../lib/format';

const CATEGORIES_IN  = ['pagamento','venda','renovacao','outros'];
const CATEGORIES_OUT = ['vps','funcionarios','apis','marketing','infra','outros'];

export default function Finance() {
  const [rows, setRows] = useState([]);
  const [filters, setFilters] = useState({ type:'', category:'', from:'', to:'' });
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const load = () => financeService.list(filters).then(r => setRows(r.data)).catch(() => toast.error('Erro ao carregar'));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [JSON.stringify(filters)]);

  const totalIn  = rows.filter(r => r.type==='entrada').reduce((s,r) => s + Number(r.amount), 0);
  const totalOut = rows.filter(r => r.type==='saida').reduce((s,r)   => s + Number(r.amount), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Financeiro</h1>
          <p className="text-muted text-sm">Entradas e saídas</p>
        </div>
        <button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> Nova transação</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard label="Entradas (filtro)" value={brl(totalIn)}  icon={TrendingUp}   tone="success" />
        <KpiCard label="Saídas (filtro)"   value={brl(totalOut)} icon={TrendingDown} tone="danger" />
        <KpiCard label="Saldo (filtro)"    value={brl(totalIn - totalOut)} tone="primary" />
      </div>

      <div className="card grid grid-cols-1 sm:grid-cols-4 gap-3">
        <select className="input" value={filters.type} onChange={e=>setFilters(f=>({...f,type:e.target.value,category:''}))}>
          <option value="">Todos os tipos</option>
          <option value="entrada">Entradas</option>
          <option value="saida">Saídas</option>
        </select>
        <select className="input" value={filters.category} onChange={e=>setFilters(f=>({...f,category:e.target.value}))}>
          <option value="">Todas as categorias</option>
          {(filters.type==='saida' ? CATEGORIES_OUT : filters.type==='entrada' ? CATEGORIES_IN
            : [...new Set([...CATEGORIES_IN, ...CATEGORIES_OUT])]).map(c => <option key={c}>{c}</option>)}
        </select>
        <input className="input" type="date" value={filters.from} onChange={e=>setFilters(f=>({...f,from:e.target.value}))} />
        <input className="input" type="date" value={filters.to}   onChange={e=>setFilters(f=>({...f,to:e.target.value}))} />
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="table">
          <thead><tr><th>Data</th><th>Tipo</th><th>Categoria</th><th>Descrição</th><th>Valor</th><th></th></tr></thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id}>
                <td>{fmtDate(r.transaction_date)}</td>
                <td>
                  <span className={`badge ${r.type==='entrada' ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'}`}>
                    {r.type}
                  </span>
                </td>
                <td className="capitalize">{r.category}</td>
                <td>{r.description || '—'}</td>
                <td className={r.type==='entrada' ? 'text-success' : 'text-danger'}>
                  {r.type==='saida' ? '-' : '+'}{brl(r.amount)}
                </td>
                <td className="text-right pr-4">
                  <button className="btn-ghost p-2 text-danger" onClick={()=>setConfirm(r)}><Trash2 size={16}/></button>
                </td>
              </tr>
            ))}
            {rows.length===0 && <tr><td colSpan={6} className="text-center text-muted py-10">Sem transações</td></tr>}
          </tbody>
        </table>
      </div>

      <TxForm open={open} onClose={()=>setOpen(false)} onSaved={load} />
      <ConfirmDialog open={!!confirm} title="Excluir transação"
        message="Deseja realmente excluir esta transação?"
        onCancel={()=>setConfirm(null)}
        onConfirm={async ()=>{ await financeService.remove(confirm.id); toast.success('Excluída'); setConfirm(null); load(); }} />
    </div>
  );
}

function TxForm({ open, onClose, onSaved }) {
  const { register, handleSubmit, watch, reset, formState:{ isSubmitting } } = useForm({
    defaultValues: { type:'entrada', category:'pagamento', amount: 0, transaction_date: todayIso(), description:'' }
  });
  const type = watch('type');
  useEffect(() => { if (open) reset({ type:'entrada', category:'pagamento', amount: 0, transaction_date: todayIso(), description:'' }); }, [open, reset]);

  const onSubmit = async (v) => {
    try {
      v.amount = Number(v.amount);
      await financeService.create(v);
      toast.success('Transação criada');
      onClose(); onSaved();
    } catch (e) { toast.error(e?.response?.data?.error || 'Erro ao salvar'); }
  };

  const cats = type==='entrada' ? CATEGORIES_IN : CATEGORIES_OUT;

  return (
    <Modal open={open} title="Nova transação" onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Tipo</label>
            <select className="input" {...register('type')}>
              <option value="entrada">Entrada</option><option value="saida">Saída</option>
            </select>
          </div>
          <div>
            <label className="label">Categoria</label>
            <select className="input" {...register('category')}>{cats.map(c=><option key={c}>{c}</option>)}</select>
          </div>
          <div><label className="label">Valor</label><input className="input" type="number" step="0.01" {...register('amount')} /></div>
          <div><label className="label">Data</label><input className="input" type="date" {...register('transaction_date')} /></div>
          <div className="col-span-2"><label className="label">Descrição</label><input className="input" {...register('description')} /></div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
          <button disabled={isSubmitting} className="btn-primary">{isSubmitting ? 'Salvando…' : 'Salvar'}</button>
        </div>
      </form>
    </Modal>
  );
}
