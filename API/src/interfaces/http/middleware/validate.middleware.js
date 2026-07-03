'use strict';

const { validationResult } = require('express-validator');
const AppError = require('../../../shared/AppError');

// Ejecuta después de las reglas de express-validator.
// Si hay errores, responde 422 con el detalle de cada campo inválido.
// Si no hay errores, pasa al controller.
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const detalles = errors.array().map(e => ({ campo: e.path, mensaje: e.msg }));
        return next(new AppError('Datos de entrada inválidos', 422, 'VALIDATION_ERROR'));
    }
    next();
};

module.exports = validate;
