'use strict';

const { Router } = require('express');
const ctrl       = require('../controllers/GastoController');
const { requireAuth, requireAdmin } = require('../middleware/auth.middleware');

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/',              ctrl.getAll);
router.get('/categorias',    ctrl.getTotalesPorCategoria);
router.get('/:id',           ctrl.getById);
router.post('/',             ctrl.create);
router.put('/:id',           ctrl.update);
router.delete('/:id',        ctrl.delete);

module.exports = router;
