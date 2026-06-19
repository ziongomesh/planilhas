export const brl = (n) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(n || 0));
export const fmtDate = (d) => d ? new Date(d).toLocaleDateString('pt-BR') : '—';
export const todayIso = () => new Date().toISOString().slice(0,10);
