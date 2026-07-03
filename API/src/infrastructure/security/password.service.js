'use strict';

const bcrypt = require('bcryptjs');
const env    = require('../../config/environment');

const PasswordService = {

    async hash(plainText) {
        return bcrypt.hash(plainText, env.security.bcryptRounds);
    },

    // Tiempo constante → previene timing attacks
    // No lanzar error si el hash es null (usuario sin contraseña): devolver false
    async compare(plainText, hash) {
        if (!hash) return false;
        return bcrypt.compare(plainText, hash);
    },
};

module.exports = PasswordService;
