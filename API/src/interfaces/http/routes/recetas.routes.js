'use strict';

const { Router } = require('express');
const ctrl       = require('../controllers/RecetaController');
const { requireAuth, requireAdmin } = require('../middleware/auth.middleware');

const router = Router();

router.use(requireAuth);

router.get('/producto/:productoId',                      ctrl.getByProducto);
router.post('/producto/:productoId',                     requireAdmin, ctrl.bulkUpsert);
router.delete('/producto/:productoId',                   requireAdmin, ctrl.resetReceta);
router.delete('/producto/:productoId/insumo/:insumoId',  requireAdmin, ctrl.deleteLine);

module.exports = router;
