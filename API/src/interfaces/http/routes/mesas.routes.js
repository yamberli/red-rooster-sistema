'use strict';

const router         = require('express').Router();
const MesaController = require('../controllers/MesaController');
const { requireAuth, requireStaff, requireAdmin } = require('../middleware/auth.middleware');

router.use(requireAuth);

router.get('/',              requireStaff,  MesaController.getAll);
router.post('/',             requireAdmin,  MesaController.create);
router.put('/:id',           requireAdmin,  MesaController.update);
router.patch('/:id/estado',  requireStaff,  MesaController.updateEstado);

module.exports = router;
