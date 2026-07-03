'use strict';

// isOperational=true → error esperado que manejamos con gracia (401, 404, 422…)
// isOperational=false → error inesperado de programación → alertar y reiniciar
class AppError extends Error {
    constructor(message, statusCode, code = 'INTERNAL_ERROR') {
        super(message);
        this.statusCode  = statusCode;
        this.code        = code;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = AppError;
