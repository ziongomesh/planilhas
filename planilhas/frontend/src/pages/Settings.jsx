import { useAuth } from '../hooks/useAuth';
export default function Settings() {
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Configurações</h1>
        <p className="text-muted text-sm">Conta e ambiente</p>
      </div>
      <div className="card max-w-lg space-y-3">
        <div><div className="label">Nome</div><div className="font-medium">{user?.name}</div></div>
        <div><div className="label">E-mail</div><div className="font-medium">{user?.email}</div></div>
        <div><div className="label">API</div><div className="font-mono text-sm">{import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}</div></div>
      </div>
    </div>
  );
}
