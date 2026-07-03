'use strict';

const { Router } = require('express');
const ctrl       = require('../controllers/ProveedorController');
const { requireAuth, requireAdmin } = require('../middleware/auth.middleware');

const router = Router();

router.use(requireAuth);

router.get('/',              ctrl.getAll);
router.get('/:id',           ctrl.getById);
router.post('/',             requireAdmin, ctrl.create);
router.put('/:id',           requireAdmin, ctrl.update);
router.patch('/:id/toggle',  requireAdmin, ctrl.toggle);

module.exports = router;
