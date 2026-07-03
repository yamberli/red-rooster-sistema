'use strict';

// Removed — no refresh_tokens table in v2 schema. Access tokens last 8h.
module.exports = async function () {
    const AppError = require('../../shared/AppError');
    throw new AppError('Refresh token no soportado', 501, 'NOT_IMPLEMENTED');
};
