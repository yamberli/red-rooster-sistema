'use strict';

const router           = require('express').Router();
const PedidoController = require('../controllers/PedidoController');
const { crearPedidoRules, actualizarEstadoRules } = require('../validators/pedido.validator');
const { requireAuth, requireStaff, requireAdmin } = require('../middleware/auth.middleware');
const validate         = require('../middleware/validate.middleware');

router.use(requireAuth);

// POST /api/v1/pedidos
router.post('/', requireStaff, crearPedidoRules, validate, PedidoController.create);

// GET /api/v1/pedidos
router.get('/', requireAdmin, PedidoController.getAll);

// GET /api/v1/pedidos/cocina — pantalla de cocina (acceso staff)
router.get('/cocina', requireStaff, PedidoController.getKitchen);

// GET /api/v1/pedidos/:id
router.get('/:id', requireStaff, PedidoController.getById);

// PATCH /api/v1/pedidos/:id/estado
router.patch('/:id/estado', requireStaff, actualizarEstadoRules, validate, PedidoController.updateEstado);

module.exports = router;
