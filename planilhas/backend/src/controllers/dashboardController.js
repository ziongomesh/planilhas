const pool = require('../config/db');

exports.summary = async (req, res) => {
  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0,0,0,0);
  const monthIso = monthStart.toISOString().slice(0,10);

  const [[{ total_clients }]] = await pool.query('SELECT COUNT(*) AS total_clients FROM clients');
  const [[{ active_clients }]] = await pool.query("SELECT COUNT(*) AS active_clients FROM clients WHERE status = 'ativo' AND due_date >= CURDATE()");
  const [[{ overdue_clients }]] = await pool.query("SELECT COUNT(*) AS overdue_clients FROM clients WHERE due_date < CURDATE() AND status <> 'inativo'");
  const [[{ expiring_clients }]] = await pool.query("SELECT COUNT(*) AS expiring_clients FROM clients WHERE due_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 5 DAY)");

  const [[{ revenue_month }]] = await pool.query(
    "SELECT COALESCE(SUM(amount),0) AS revenue_month FROM financial_transactions WHERE type='entrada' AND transaction_date >= ?",
    [monthIso]
  );
  const [[{ expenses_month }]] = await pool.query(
    "SELECT COALESCE(SUM(amount),0) AS expenses_month FROM financial_transactions WHERE type='saida' AND transaction_date >= ?",
    [monthIso]
  );

  const [revenue_by_version] = await pool.query(
    "SELECT software_version AS version, COALESCE(SUM(price),0) AS total FROM clients WHERE status='ativo' GROUP BY software_version"
  );

  const [monthly_series] = await pool.query(`
    SELECT DATE_FORMAT(transaction_date,'%Y-%m') AS month,
           SUM(CASE WHEN type='entrada' THEN amount ELSE 0 END) AS revenue,
           SUM(CASE WHEN type='saida'   THEN amount ELSE 0 END) AS expenses
    FROM financial_transactions
    WHERE transaction_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
    GROUP BY month ORDER BY month
  `);

  res.json({
    kpis: {
      total_clients, active_clients, overdue_clients, expiring_clients,
      revenue_month: Number(revenue_month),
      expenses_month: Number(expenses_month),
      net_profit: Number(revenue_month) - Number(expenses_month),
    },
    revenue_by_version,
    monthly_series,
  });
};
