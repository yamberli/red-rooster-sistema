'use strict';

const { body } = require('express-validator');

const crearPedidoRules = [
    body('tipo')
        .isIn(['mesa', 'llevar', 'domicilio'])
        .withMessage('tipo debe ser mesa, llevar o domicilio'),

    body('mesaId')
        .if(body('tipo').equals('mesa'))
        .notEmpty().withMessage('mesaId es requerido para pedidos en mesa')
        .isInt({ min: 1 }).withMessage('mesaId inválido'),

    body('clienteId')
        .optional().isInt({ min: 1 }).withMessage('clienteId inválido'),

    body('canal')
        .optional()
        .isIn(['local', 'rappi', 'didi', 'web'])
        .withMessage('canal debe ser local, rappi, didi o web'),

    body('items')
        .isArray({ min: 1 }).withMessage('El pedido debe tener al menos 1 ítem'),

    body('items.*.productoId')
        .isInt({ min: 1 }).withMessage('productoId inválido'),

    body('items.*.qty')
        .isInt({ min: 1, max: 99 }).withMessage('qty debe ser entre 1 y 99'),

    body('nota')
        .optional().trim().isLength({ max: 500 }).withMessage('Nota muy larga'),
];

const actualizarEstadoRules = [
    body('estado')
        .isIn(['en_cocina', 'servido', 'pagado', 'anulado'])
        .withMessage('Estado inválido'),
    body('metodoPago')
        .if(body('estado').equals('pagado'))
        .notEmpty().withMessage('Método de pago requerido al pagar')
        .isIn(['efectivo', 'tarjeta', 'transferencia', 'plataforma'])
        .withMessage('Método de pago inválido'),
];

module.exports = { crearPedidoRules, actualizarEstadoRules };
