'use strict';

const router               = require('express').Router();
const InventarioController = require('../controllers/InventarioController');
const { insumoRules, movimientoRules } = require('../validators/inventario.validator');
const { requireAuth, requireAdmin } = require('../middleware/auth.middleware');
const validate             = require('../middleware/validate.middleware');

router.use(requireAuth, requireAdmin);

// GET  /api/v1/inventario
router.get('/',                  InventarioController.getAll);

// POST /api/v1/inventario/insumos
router.post('/insumos',          insumoRules, validate, InventarioController.create);

// PUT  /api/v1/inventario/insumos/:id
router.put('/insumos/:id',       insumoRules, validate, InventarioController.update);

// POST /api/v1/inventario/movimientos
router.post('/movimientos',      movimientoRules, validate, InventarioController.registrarMovimiento);

// GET  /api/v1/inventario/:id/movimientos
router.get('/:id/movimientos',   InventarioController.getMovimientos);

module.exports = router;
