const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');

const authC = require('../controllers/authController');
const clientsC = require('../controllers/clientsController');
const financeC = require('../controllers/financeController');
const dashC = require('../controllers/dashboardController');
const reportsC = require('../controllers/reportsController');

// ---- Auth ----
router.post('/auth/register',
  body('name').isString().isLength({ min: 2, max: 100 }),
  body('email').isEmail().normalizeEmail(),
  body('password').isString().isLength({ min: 6, max: 100 }),
  validate, authC.register);

router.post('/auth/login',
  body('email').isEmail().normalizeEmail(),
  body('password').isString().isLength({ min: 1 }),
  validate, authC.login);

// ---- Clients ----
router.get('/clients', auth, clientsC.list);
router.post('/clients', auth,
  body('name').isString().isLength({ min: 1, max: 150 }),
  body('phone').isString().isLength({ min: 1, max: 30 }),
  body('email').optional({ values: 'falsy' }).isEmail(),
  body('software_version').isIn(['3.6','4.0.2','4.5.4']),
  body('plan_type').isIn(['mensal','semanal','personalizado']),
  body('price').isFloat({ min: 0 }),
  body('due_date').isISO8601(),
  body('status').optional().isIn(['ativo','inativo','vencendo','atrasado']),
  validate, clientsC.create);

router.put('/clients/:id', auth, clientsC.update);
router.delete('/clients/:id', auth, clientsC.remove);

// ---- Finance ----
router.get('/finance', auth, financeC.list);
router.post('/finance', auth,
  body('type').isIn(['entrada','saida']),
  body('category').isString().isLength({ min: 1, max: 60 }),
  body('amount').isFloat({ min: 0 }),
  body('transaction_date').isISO8601(),
  validate, financeC.create);
router.delete('/finance/:id', auth, financeC.remove);

// ---- Dashboard / Reports ----
router.get('/dashboard', auth, dashC.summary);
router.get('/reports', auth, reportsC.report);

module.exports = router;
