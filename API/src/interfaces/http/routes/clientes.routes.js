'use strict';

const { Router } = require('express');
const ctrl       = require('../controllers/ClienteController');
const { requireAuth, requireCajero, requireAdmin } = require('../middleware/auth.middleware');

const router = Router();

router.use(requireAuth);

router.get('/',     requireCajero, ctrl.getAll);
router.get('/:id',  requireCajero, ctrl.getById);
router.post('/',    requireCajero, ctrl.create);
router.put('/:id',  requireAdmin,  ctrl.update);

module.exports = router;
