'use strict';

const router             = require('express').Router();
const ProductoController = require('../controllers/ProductoController');
const { productoRules }  = require('../validators/producto.validator');
const { requireAuth, requireAdmin } = require('../middleware/auth.middleware');
const validate           = require('../middleware/validate.middleware');

router.use(requireAuth);

router.get('/categorias', ProductoController.getCategorias);
router.get('/margenes',   requireAdmin, ProductoController.getMargenes);
router.get('/',           ProductoController.getAll);
router.get('/:id',        ProductoController.getById);
router.post('/',          requireAdmin, productoRules, validate, ProductoController.create);
router.put('/:id',        requireAdmin, productoRules, validate, ProductoController.update);
router.patch('/:id/toggle', requireAdmin, ProductoController.toggle);

module.exports = router;
