const pool = require('../config/db');

// Recalcula status com base na data de vencimento
function computeStatus(due_date, current) {
  if (current === 'inativo') return 'inativo';
  const today = new Date(); today.setHours(0,0,0,0);
  const due = new Date(due_date);
  if (due < today) return 'atrasado';
  const diff = (due - today) / (1000*60*60*24);
  if (diff <= 5) return 'vencendo';
  return 'ativo';
}

exports.list = async (req, res) => {
  const { search = '', version = '', status = '', page = 1, limit = 20 } = req.query;
  const offset = (Number(page) - 1) * Number(limit);

  const where = [];
  const params = [];
  if (search)  { where.push('(name LIKE ? OR email LIKE ? OR phone LIKE ?)'); params.push(`%${search}%`,`%${search}%`,`%${search}%`); }
  if (version) { where.push('software_version = ?'); params.push(version); }
  if (status)  { where.push('status = ?'); params.push(status); }
  const wsql = where.length ? 'WHERE ' + where.join(' AND ') : '';

  const [rows]   = await pool.query(`SELECT * FROM clients ${wsql} ORDER BY due_date ASC LIMIT ? OFFSET ?`, [...params, Number(limit), offset]);
  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM clients ${wsql}`, params);

  // Atualiza status volátil na resposta
  const data = rows.map(c => ({ ...c, status: computeStatus(c.due_date, c.status) }));
  res.json({ data, total, page: Number(page), limit: Number(limit) });
};

exports.create = async (req, res) => {
  const { name, phone, email, software_version, plan_type, price, due_date, status = 'ativo', notes = '' } = req.body;
  const [r] = await pool.query(
    `INSERT INTO clients (name, phone, email, software_version, plan_type, price, due_date, status, notes)
     VALUES (?,?,?,?,?,?,?,?,?)`,
    [name, phone, email, software_version, plan_type, price, due_date, status, notes]
  );
  res.status(201).json({ id: r.insertId });
};

exports.update = async (req, res) => {
  const { id } = req.params;
  const { name, phone, email, software_version, plan_type, price, due_date, status, notes } = req.body;
  await pool.query(
    `UPDATE clients SET name=?, phone=?, email=?, software_version=?, plan_type=?, price=?, due_date=?, status=?, notes=? WHERE id=?`,
    [name, phone, email, software_version, plan_type, price, due_date, status, notes, id]
  );
  res.json({ ok: true });
};

exports.remove = async (req, res) => {
  await pool.query('DELETE FROM clients WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
};
