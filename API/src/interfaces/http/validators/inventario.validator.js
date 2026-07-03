'use strict';

const { body } = require('express-validator');

const insumoRules = [
    body('nombre')
        .trim().notEmpty().withMessage('El nombre es requerido')
        .isLength({ max: 120 }),
    body('unidad')
        .isIn(['kg', 'g', 'l', 'ml', 'und', 'paq'])
        .withMessage('Unidad de medida inválida'),
    body('stockMinimo')
        .optional().isFloat({ min: 0 }).withMessage('Stock mínimo inválido'),
    body('costoUnidad')
        .optional().isInt({ min: 0 }).withMessage('Costo por unidad inválido'),
    body('proveedorId')
        .optional().isInt({ min: 1 }).withMessage('proveedorId inválido'),
];

const movimientoRules = [
    body('insumoId')
        .isInt({ min: 1 }).withMessage('insumoId inválido'),
    body('tipo')
        .isIn(['venta', 'compra', 'produccion', 'merma', 'ajuste'])
        .withMessage('Tipo inválido'),
    body('cantidad')
        .isFloat({ min: 0.001 }).withMessage('Cantidad debe ser mayor a 0'),
    body('notas')
        .optional().trim().isLength({ max: 200 }),
];

module.exports = { insumoRules, movimientoRules };
