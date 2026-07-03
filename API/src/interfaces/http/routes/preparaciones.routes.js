'use strict';

const { Router } = require('express');
const ctrl       = require('../controllers/PreparacionController');
const { requireAdmin, requireAuth } = require('../middleware/auth.middleware');

const router = Router();

router.get('/',                                requireAuth,  ctrl.getAll);
router.get('/:id',                             requireAuth,  ctrl.getById);
router.post('/',                               requireAdmin, ctrl.create);
router.put('/:id',                             requireAdmin, ctrl.update);
router.delete('/:id',                          requireAdmin, ctrl.delete);
router.post('/:id/insumos',                    requireAdmin, ctrl.addInsumo);
router.delete('/:id/insumos/:insumoId',        requireAdmin, ctrl.removeInsumo);

module.exports = router;
