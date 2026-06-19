# ERP Financeiro - Backend

API REST em Node.js + Express + MySQL para gerenciamento financeiro de empresa de software de acesso remoto.

## Stack
- Node.js + Express
- MySQL (mysql2)
- JWT + bcryptjs
- CORS + dotenv + express-validator

## Como rodar

```bash
# 1) Instalar deps
npm install

# 2) Configurar variáveis
cp .env.example .env
# edite .env com sua senha do MySQL

# 3) Criar o banco e as tabelas
mysql -u root -p < src/database/schema.sql

# 4) (opcional) Popular dados de exemplo + usuário admin
npm run seed

# 5) Subir o servidor (porta 3000)
npm run dev
```

## Login padrão (após seed)
- email: `admin@empresa.com`
- senha: `admin123`

## Rotas

### Auth
- `POST /api/auth/register` — `{ name, email, password }`
- `POST /api/auth/login` — `{ email, password }` → `{ token, user }`

### Clientes (auth)
- `GET  /api/clients?search=&version=&status=&page=1&limit=20`
- `POST /api/clients`
- `PUT  /api/clients/:id`
- `DELETE /api/clients/:id`

### Financeiro (auth)
- `GET  /api/finance?type=&category=&from=&to=`
- `POST /api/finance`
- `DELETE /api/finance/:id`

### Dashboard (auth)
- `GET /api/dashboard` — KPIs, receita por versão, série mensal, vencendo/atrasados

### Relatórios (auth)
- `GET /api/reports?period=monthly|weekly|annual&from=&to=`

Todas as rotas (exceto auth) exigem header: `Authorization: Bearer <token>`
