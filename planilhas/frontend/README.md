# ERP Financeiro - Frontend (React + Vite)

## Rodar
```bash
npm install
cp .env.example .env   # ajuste a URL se necessário
npm run dev            # http://localhost:5173
```
Requer o backend rodando em `http://localhost:3000` (veja pacote `erp-backend`).

Login padrão (após `npm run seed` no backend): `admin@empresa.com` / `admin123`

## Stack
React 18 • Vite • TailwindCSS (dark) • React Router • Axios • React Hook Form • Recharts • Sonner (toast)

## Estrutura
```
src/
  pages/        Login, Dashboard, Clients, Finance, Reports, Settings
  components/   KpiCard, DataTable, ConfirmDialog, ChartCard
  layouts/      AppLayout (sidebar)
  services/     api.js (axios), authService, clientsService, financeService
  contexts/     AuthContext
  hooks/        useAuth
```
