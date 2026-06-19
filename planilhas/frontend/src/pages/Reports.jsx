import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Download, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { reportsService } from '../services/financeService';
import KpiCard from '../components/KpiCard.jsx';
import { brl } from '../lib/format';

export default function Reports() {
  const [period, setPeriod] = useState('monthly');
  const [data, setData] = useState(null);

  useEffect(() => {
    reportsService.get({ period }).then(setData).catch(()=>toast.error('Erro ao carregar'));
  }, [period]);

  const totals = (data?.series || []).reduce((a, r) => ({
    revenue: a.revenue + Number(r.revenue||0),
    expenses: a.expenses + Number(r.expenses||0),
    net: a.net + Number(r.net||0),
  }), { revenue:0, expenses:0, net:0 });

  // Exporta CSV (Excel-friendly) das linhas do relatório
  const exportCsv = () => {
    if (!data) return;
    const header = ['Período','Receita','Gastos','Líquido'];
    const lines = data.series.map(r => [r.bucket, r.revenue, r.expenses, r.net].join(';'));
    const csv = [header.join(';'), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `relatorio-${period}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exportado');
  };

  // PDF simples via window.print() — o navegador gera o PDF
  const exportPdf = () => window.print();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Relatórios</h1>
          <p className="text-muted text-sm">Lucro líquido, receitas e gastos</p>
        </div>
        <div className="flex gap-2">
          <select className="input" value={period} onChange={e=>setPeriod(e.target.value)}>
            <option value="weekly">Semanal</option>
            <option value="monthly">Mensal</option>
            <option value="annual">Anual</option>
          </select>
          <button className="btn-ghost" onClick={exportCsv}><Download size={16}/> Excel/CSV</button>
          <button className="btn-ghost" onClick={exportPdf}><FileText size={16}/> PDF</button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <KpiCard label="Receita total"   value={brl(totals.revenue)}  tone="success" />
        <KpiCard label="Gastos totais"   value={brl(totals.expenses)} tone="danger" />
        <KpiCard label="Lucro líquido"   value={brl(totals.net)}      tone="primary" />
        <KpiCard label="Clientes ativos" value={data?.clients?.active ?? '—'} tone="muted"
                 hint={`${data?.clients?.inactive ?? 0} inativos`} />
      </div>

      <div className="card">
        <h3 className="font-semibold mb-4">Receita vs Gastos</h3>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={data?.series || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#22304a"/>
            <XAxis dataKey="bucket" stroke="#8b9bb4" fontSize={12}/>
            <YAxis stroke="#8b9bb4" fontSize={12}/>
            <Tooltip contentStyle={{ background:'#121826', border:'1px solid #22304a', borderRadius:8 }} formatter={(v)=>brl(v)} />
            <Legend />
            <Bar dataKey="revenue" name="Receita" fill="#10b981" radius={[4,4,0,0]} />
            <Bar dataKey="expenses" name="Gastos" fill="#ef4444" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="table">
          <thead><tr><th>Período</th><th>Receita</th><th>Gastos</th><th>Líquido</th></tr></thead>
          <tbody>
            {(data?.series || []).map((r,i)=>(
              <tr key={i}>
                <td>{r.bucket}</td>
                <td className="text-success">{brl(r.revenue)}</td>
                <td className="text-danger">{brl(r.expenses)}</td>
                <td className={Number(r.net) >= 0 ? 'text-success' : 'text-danger'}>{brl(r.net)}</td>
              </tr>
            ))}
            {(!data?.series?.length) && <tr><td colSpan={4} className="text-center text-muted py-10">Sem dados</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
