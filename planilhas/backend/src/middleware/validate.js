// Centraliza retorno de erros do express-validator
const { validationResult } = require('express-validator');

module.exports = function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: 'Validação falhou', details: errors.array() });
  }
  next();
};
