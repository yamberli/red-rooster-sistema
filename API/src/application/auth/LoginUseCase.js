'use strict';

const AuthRepository  = require('../../infrastructure/database/repositories/AuthRepository');
const JwtService      = require('../../infrastructure/security/jwt.service');
const PasswordService = require('../../infrastructure/security/password.service');
const AppError        = require('../../shared/AppError');

const INVALID_MSG = 'Credenciales incorrectas';

async function loginUseCase({ usuario, password }) {
    const user = await AuthRepository.findByUsuario(usuario);

    if (!user || !user.activo) {
        await PasswordService.compare(password, '$2a$12$invalido_hash_para_timing_attack_x');
        throw new AppError(INVALID_MSG, 401, 'INVALID_CREDENTIALS');
    }

    const valid = await PasswordService.compare(password, user.password_hash);
    if (!valid) throw new AppError(INVALID_MSG, 401, 'INVALID_CREDENTIALS');

    const token = JwtService.signAccess(user);

    return {
        token,
        user: { id: user.id, nombre: user.nombre, rol: user.rol },
    };
}

module.exports = loginUseCase;
