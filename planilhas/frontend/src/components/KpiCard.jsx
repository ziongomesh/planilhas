import clsx from 'clsx';
export default function KpiCard({ label, value, icon: Icon, tone = 'primary', hint }) {
  const tones = {
    primary: 'text-primary bg-primary/10',
    success: 'text-success bg-success/10',
    danger:  'text-danger  bg-danger/10',
    warning: 'text-warning bg-warning/10',
    muted:   'text-muted   bg-surface2',
  };
  return (
    <div className="card flex items-start justify-between">
      <div>
        <p className="text-xs text-muted uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-semibold mt-2">{value}</p>
        {hint && <p className="text-xs text-muted mt-1">{hint}</p>}
      </div>
      {Icon && <div className={clsx('p-3 rounded-lg', tones[tone])}><Icon size={20} /></div>}
    </div>
  );
}
