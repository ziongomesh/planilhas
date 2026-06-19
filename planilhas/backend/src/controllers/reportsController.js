const pool = require('../config/db');

exports.report = async (req, res) => {
  const { period = 'monthly', from, to } = req.query;
  const fmt = period === 'annual' ? '%Y' : period === 'weekly' ? '%x-W%v' : '%Y-%m';

  const params = [];
  let range = '';
  if (from && to) { range = 'WHERE transaction_date BETWEEN ? AND ?'; params.push(from, to); }

  const [series] = await pool.query(`
    SELECT DATE_FORMAT(transaction_date, '${fmt}') AS bucket,
           SUM(CASE WHEN type='entrada' THEN amount ELSE 0 END) AS revenue,
           SUM(CASE WHEN type='saida'   THEN amount ELSE 0 END) AS expenses,
           SUM(CASE WHEN type='entrada' THEN amount ELSE -amount END) AS net
    FROM financial_transactions
    ${range}
    GROUP BY bucket ORDER BY bucket
  `, params);

  const [[clients_active]]   = await pool.query("SELECT COUNT(*) AS c FROM clients WHERE status='ativo'");
  const [[clients_inactive]] = await pool.query("SELECT COUNT(*) AS c FROM clients WHERE status='inativo'");
  const [revenue_by_version] = await pool.query(
    "SELECT software_version AS version, COALESCE(SUM(price),0) AS total FROM clients WHERE status='ativo' GROUP BY software_version"
  );

  res.json({
    period,
    series,
    clients: { active: clients_active.c, inactive: clients_inactive.c },
    revenue_by_version,
  });
};
