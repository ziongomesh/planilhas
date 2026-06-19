// Popula admin + dados de exemplo
require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

(async () => {
  try {
    const hash = await bcrypt.hash('admin123', 10);
    await pool.query(
      `INSERT IGNORE INTO users (name, email, password) VALUES (?, ?, ?)`,
      ['Admin', 'admin@empresa.com', hash]
    );

    await pool.query(`INSERT INTO clients (name, phone, email, software_version, plan_type, price, due_date, status, notes) VALUES
      ('João Silva','+5511999990001','joao@x.com','4.5.4','mensal',300,DATE_ADD(CURDATE(), INTERVAL 10 DAY),'ativo','Cliente VIP'),
      ('Maria Souza','+5511999990002','maria@x.com','4.0.2','mensal',250,DATE_ADD(CURDATE(), INTERVAL 3 DAY),'vencendo',''),
      ('Pedro Lima','+5511999990003','pedro@x.com','3.6','semanal',80,DATE_SUB(CURDATE(), INTERVAL 2 DAY),'atrasado','Renovação pendente'),
      ('Acme Ltda','+5511999990004','fin@acme.com','4.5.4','personalizado',500,DATE_ADD(CURDATE(), INTERVAL 25 DAY),'ativo','Contrato anual')`);

    await pool.query(`INSERT INTO financial_transactions (type, category, description, amount, transaction_date) VALUES
      ('entrada','pagamento','Pagamento João Silva',300,CURDATE()),
      ('entrada','renovacao','Renovação Acme',500,DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
      ('saida','vps','Servidor Hetzner',180,DATE_SUB(CURDATE(), INTERVAL 4 DAY)),
      ('saida','marketing','Google Ads',300,DATE_SUB(CURDATE(), INTERVAL 7 DAY)),
      ('saida','funcionarios','Salário dev',2500,DATE_SUB(CURDATE(), INTERVAL 10 DAY))`);

    console.log('✅ Seed concluído. Login: admin@empresa.com / admin123');
    process.exit(0);
  } catch (e) { console.error(e); process.exit(1); }
})();
