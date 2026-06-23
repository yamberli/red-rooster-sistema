const express = require('express');
const router = express.Router();
const productosController = require('../controllers/productos.controller');

// Enlazamos cada ruta con su función del controlador
router.get('/', productosController.getProductos);
router.get('/:id', productosController.getProductoById);
router.post('/', productosController.createProducto);
router.put('/:id', productosController.updateProducto);
router.delete('/:id', productosController.deleteProducto);

module.exports = router;
