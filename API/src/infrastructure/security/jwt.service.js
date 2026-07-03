'use strict';

const jwt      = require('jsonwebtoken');
const crypto   = require('crypto');
const env      = require('../../config/environment');
const AppError = require('../../shared/AppError');

const JwtService = {

    signAccess(payload) {
        return jwt.sign(
            { sub: payload.id, rol: payload.rol, nombre: payload.nombre },
            env.jwt.accessSecret,
            { expiresIn: '8h', issuer: 'red-rooster-api' }
        );
    },

    verifyAccess(token) {
        try {
            return jwt.verify(token, env.jwt.accessSecret, { issuer: 'red-rooster-api' });
        } catch {
            throw new AppError('Token inválido o expirado', 401, 'TOKEN_INVALID');
        }
    },

    hashToken(token) {
        return crypto.createHash('sha256').update(token).digest('hex');
    },
};

module.exports = JwtService;
