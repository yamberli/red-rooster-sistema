'use strict';

const logger = require('../../../shared/logger');
const env    = require('../../../config/environment');

// Centraliza TODOS los errores de la aplicación.
// Los controllers no deben tener lógica de respuesta de error — solo llaman next(err).

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
    // Error operacional: esperado (422, 401, 404, etc.)
    if (err.isOperational) {
        logger.warn(`[${req.method}] ${req.path} → ${err.statusCode} ${err.code}: ${err.message}`);
        return res.status(err.statusCode).json({
            error: err.message,
            code:  err.code,
        });
    }

    // Error inesperado de programación: loguear con stack trace completo
    logger.error(`[UNHANDLED] [${req.method}] ${req.path}`, {
        message: err.message,
        stack:   err.stack,
    });

    // En producción: mensaje genérico (no revelar stack trace al cliente)
    const message = env.server.isProd
        ? 'Error interno del servidor'
        : err.message;

    return res.status(500).json({
        error: message,
        code:  'INTERNAL_ERROR',
        ...(env.server.isProd ? {} : { stack: err.stack }),
    });
};

// Captura rutas no encontradas (404) antes del error handler
const notFound = (req, res, next) => {
    const AppError = require('../../../shared/AppError');
    next(new AppError(`Ruta no encontrada: ${req.method} ${req.path}`, 404, 'NOT_FOUND'));
};

module.exports = { errorHandler, notFound };
