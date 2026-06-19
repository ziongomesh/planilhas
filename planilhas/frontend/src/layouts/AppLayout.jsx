import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Wallet, BarChart3, Settings, LogOut, Menu } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import clsx from 'clsx';

const items = [
  { to: '/dashboard',     label: 'Dashboard',     icon: LayoutDashboard },
  { to: '/clientes',      label: 'Clientes',      icon: Users },
  { to: '/financeiro',    label: 'Financeiro',    icon: Wallet },
  { to: '/relatorios',    label: 'Relatórios',    icon: BarChart3 },
  { to: '/configuracoes', label: 'Configurações', icon: Settings },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-bg">
      {/* Sidebar */}
      <aside className={clsx(
        'fixed lg:static z-30 inset-y-0 left-0 w-64 bg-surface border-r border-border flex flex-col transition-transform',
        open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        <div className="px-6 py-5 border-b border-border">
          <h1 className="text-lg font-bold">RemoteSoft <span className="text-primary">ERP</span></h1>
          <p className="text-xs text-muted mt-0.5">Painel financeiro</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}
              className={({ isActive }) => clsx(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition',
                isActive ? 'bg-primary/15 text-primary' : 'text-muted hover:bg-surface2 hover:text-text'
              )}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-border">
          <div className="px-3 py-2 text-sm">
            <div className="font-medium truncate">{user?.name}</div>
            <div className="text-xs text-muted truncate">{user?.email}</div>
          </div>
          <button onClick={() => { logout(); nav('/login'); }}
            className="w-full mt-1 btn-ghost justify-start">
            <LogOut size={16} /> Sair
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-border bg-surface">
          <button onClick={() => setOpen(true)} className="btn-ghost"><Menu size={20} /></button>
          <span className="font-semibold">RemoteSoft ERP</span>
          <span className="w-8" />
        </header>
        <main className="flex-1 p-4 lg:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
