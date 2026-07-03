'use strict';

const { Router } = require('express');
const ctrl       = require('../controllers/ReservaController');
const { requireAuth, requireCajero, requireAdmin } = require('../middleware/auth.middleware');

const router = Router();

router.use(requireAuth);

router.get('/',              requireCajero, ctrl.getAll);
router.get('/:id',           requireCajero, ctrl.getById);
router.post('/',             requireCajero, ctrl.create);
router.put('/:id',           requireCajero, ctrl.update);
router.patch('/:id/estado',  requireCajero, ctrl.updateEstado);
router.delete('/:id',        requireAdmin,  ctrl.delete);

module.exports = router;
