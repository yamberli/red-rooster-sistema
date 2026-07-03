'use strict';

const { body } = require('express-validator');

const productoRules = [
    body('categoriaId')
        .isInt({ min: 1 }).withMessage('categoriaId inválido'),
    body('nombre')
        .trim()
        .notEmpty().withMessage('El nombre es requerido')
        .isLength({ max: 120 }).withMessage('Nombre muy largo'),
    body('precio')
        .isInt({ min: 1 }).withMessage('El precio debe ser mayor a 0'),
    body('costo')
        .optional()
        .isInt({ min: 0 }).withMessage('El costo debe ser >= 0'),
    body('descripcion')
        .optional().trim().isLength({ max: 300 }),
    body('esPromo')
        .optional().isBoolean().withMessage('esPromo debe ser booleano'),
];

module.exports = { productoRules };
