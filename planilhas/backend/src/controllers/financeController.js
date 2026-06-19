const pool = require('../config/db');

exports.list = async (req, res) => {
  const { type = '', category = '', from = '', to = '' } = req.query;
  const where = [];
  const params = [];
  if (type)     { where.push('type = ?'); params.push(type); }
  if (category) { where.push('category = ?'); params.push(category); }
  if (from)     { where.push('transaction_date >= ?'); params.push(from); }
  if (to)       { where.push('transaction_date <= ?'); params.push(to); }
  const wsql = where.length ? 'WHERE ' + where.join(' AND ') : '';

  const [rows] = await pool.query(
    `SELECT * FROM financial_transactions ${wsql} ORDER BY transaction_date DESC, id DESC`, params
  );
  res.json({ data: rows });
};

exports.create = async (req, res) => {
  const { type, category, description = '', amount, transaction_date } = req.body;
  const [r] = await pool.query(
    `INSERT INTO financial_transactions (type, category, description, amount, transaction_date)
     VALUES (?,?,?,?,?)`,
    [type, category, description, amount, transaction_date]
  );
  res.status(201).json({ id: r.insertId });
};

exports.remove = async (req, res) => {
  await pool.query('DELETE FROM financial_transactions WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
};
