'use strict';

const JwtService = require('../../../infrastructure/security/jwt.service');
const AppError   = require('../../../shared/AppError');

const requireAuth = (req, res, next) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
        return next(new AppError('Token de acceso requerido', 401, 'TOKEN_MISSING'));
    }
    try {
        req.user = JwtService.verifyAccess(header.split(' ')[1]);
        next();
    } catch (err) {
        next(err);
    }
};

const requireRole = (...roles) => (req, res, next) => {
    if (!req.user) return next(new AppError('No autenticado', 401, 'NOT_AUTHENTICATED'));
    if (!roles.includes(req.user.rol)) {
        return next(new AppError(`Acceso restringido. Rol requerido: ${roles.join(' o ')}`, 403, 'INSUFFICIENT_ROLE'));
    }
    next();
};

const requireAdmin  = requireRole('admin');
const requireStaff  = requireRole('admin', 'cajero', 'mesero', 'cocina');
const requireCajero = requireRole('admin', 'cajero');
const requireCocina = requireRole('admin', 'cocina');

module.exports = { requireAuth, requireRole, requireAdmin, requireStaff, requireCajero, requireCocina };
