'use strict';

const router              = require('express').Router();
const DashboardController = require('../controllers/DashboardController');
const { requireAuth, requireAdmin } = require('../middleware/auth.middleware');

router.use(requireAuth, requireAdmin);

router.get('/',        DashboardController.getSummary);
router.get('/semanal', DashboardController.getResumenSemanal);

module.exports = router;
