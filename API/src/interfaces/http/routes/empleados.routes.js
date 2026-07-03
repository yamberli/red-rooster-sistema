'use strict';

const { Router } = require('express');
const ctrl       = require('../controllers/EmpleadoController');
const { requireAuth, requireAdmin } = require('../middleware/auth.middleware');

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/',                    ctrl.getAll);
router.get('/asistencias',         ctrl.getAsistencias);
router.get('/:id',                 ctrl.getById);
router.post('/',                   ctrl.create);
router.put('/:id',                 ctrl.update);
router.patch('/:id/toggle',        ctrl.toggle);
router.post('/:id/asistencia',     ctrl.registrarAsistencia);

module.exports = router;
