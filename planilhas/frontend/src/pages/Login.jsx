import { useForm } from 'react-hook-form';
import { useNavigate, Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../hooks/useAuth';
import { Lock } from 'lucide-react';

export default function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    defaultValues: { email: 'admin@admin.com', password: 'admin123' },
  });

  if (user) return <Navigate to="/dashboard" replace />;

  const onSubmit = async ({ email, password }) => {
    try {
      await login(email, password);
      toast.success('Bem-vindo!');
      nav('/dashboard');
    } catch (e) {
      toast.error(e?.response?.data?.error || 'Falha no login');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg p-4">
      <div className="card w-full max-w-md">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-primary/10 text-primary"><Lock size={22} /></div>
          <div>
            <h1 className="text-xl font-bold">RemoteSoft ERP</h1>
            <p className="text-sm text-muted">Acesse o painel financeiro</p>
          </div>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">E-mail</label>
            <input type="email" className="input" {...register('email', { required: true })} />
          </div>
          <div>
            <label className="label">Senha</label>
            <input type="password" className="input" {...register('password', { required: true })} />
          </div>
          <button disabled={isSubmitting} className="btn-primary w-full justify-center">
            {isSubmitting ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
}
