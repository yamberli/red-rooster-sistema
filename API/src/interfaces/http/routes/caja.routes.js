'use strict';

const router         = require('express').Router();
const CajaController = require('../controllers/CajaController');
const { requireAuth, requireAdmin, requireCajero } = require('../middleware/auth.middleware');
const { body }       = require('express-validator');
const validate       = require('../middleware/validate.middleware');

router.use(requireAuth);

// GET  /api/v1/caja/turno
router.get('/turno',          requireCajero, CajaController.getTurnoActivo);

// GET  /api/v1/caja/turno/:id
router.get('/turno/:id',      requireAdmin,  CajaController.getTurnoDetalle);

// POST /api/v1/caja/turno/abrir
router.post('/turno/abrir',
    requireCajero,
    [body('baseCaja').optional().isInt({ min: 0 })],
    validate,
    CajaController.abrirTurno
);

// POST /api/v1/caja/turno/cerrar
router.post('/turno/cerrar',  requireCajero, CajaController.cerrarTurno);

// POST /api/v1/caja/transacciones
router.post('/transacciones',
    requireCajero,
    [
        body('tipo').isIn(['ingreso', 'egreso']),
        body('concepto').trim().notEmpty().isLength({ max: 200 }),
        body('monto').isInt({ min: 1 }),
        body('metodoPago').isIn(['efectivo', 'tarjeta', 'nequi', 'bancolombia']),
    ],
    validate,
    CajaController.registrarTransaccion
);

// GET  /api/v1/caja/historial
router.get('/historial',      requireAdmin,  CajaController.getHistorial);

module.exports = router;
