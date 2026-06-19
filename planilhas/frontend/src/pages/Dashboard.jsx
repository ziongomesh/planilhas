import { useEffect, useState } from 'react';
import { Users, TrendingUp, TrendingDown, DollarSign, AlertTriangle, Clock } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';
import KpiCard from '../components/KpiCard.jsx';
import { dashboardService } from '../services/financeService';
import { brl } from '../lib/format';
import { toast } from 'sonner';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b'];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.summary()
      .then(setData)
      .catch(() => toast.error('Erro ao carregar dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-muted">Carregando…</div>;
  if (!data) return null;

  const k = data.kpis;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted text-sm">Visão geral do mês corrente</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard label="Receita mensal"  value={brl(k.revenue_month)}  icon={TrendingUp}  tone="success" />
        <KpiCard label="Gastos mensais"  value={brl(k.expenses_month)} icon={TrendingDown} tone="danger" />
        <KpiCard label="Lucro líquido"   value={brl(k.net_profit)}     icon={DollarSign}  tone="primary" />
        <KpiCard label="Clientes ativos" value={`${k.active_clients}/${k.total_clients}`} icon={Users} tone="muted" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <KpiCard label="Vencendo (5d)" value={k.expiring_clients} icon={Clock}         tone="warning" />
        <KpiCard label="Atrasados"     value={k.overdue_clients}  icon={AlertTriangle} tone="danger" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card lg:col-span-2">
          <h3 className="font-semibold mb-4">Receita vs Gastos (12 meses)</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data.monthly_series}>
              <CartesianGrid strokeDasharray="3 3" stroke="#22304a" />
              <XAxis dataKey="month" stroke="#8b9bb4" fontSize={12} />
              <YAxis stroke="#8b9bb4" fontSize={12} />
              <Tooltip contentStyle={{ background:'#121826', border:'1px solid #22304a', borderRadius:8 }} formatter={(v)=>brl(v)} />
              <Legend />
              <Line type="monotone" dataKey="revenue" name="Receita" stroke="#10b981" strokeWidth={2} />
              <Line type="monotone" dataKey="expenses" name="Gastos" stroke="#ef4444" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Receita por versão</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={data.revenue_by_version} dataKey="total" nameKey="version" outerRadius={90} label={(e)=>e.version}>
                {data.revenue_by_version.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background:'#121826', border:'1px solid #22304a', borderRadius:8 }} formatter={(v)=>brl(v)} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
