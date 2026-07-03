'use strict';

const { body } = require('express-validator');

const loginRules = [
    body('usuario')
        .trim()
        .notEmpty().withMessage('El usuario es requerido')
        .isLength({ min: 3, max: 60 }).withMessage('Usuario inválido'),
    body('password')
        .notEmpty().withMessage('La contraseña es requerida')
        .isLength({ min: 6, max: 100 }).withMessage('Contraseña debe tener entre 6 y 100 caracteres'),
];

const createUsuarioRules = [
    body('nombre')
        .trim().notEmpty().withMessage('El nombre es requerido')
        .isLength({ max: 120 }).withMessage('Nombre muy largo'),
    body('usuario')
        .trim().notEmpty().withMessage('El usuario es requerido')
        .isLength({ min: 3, max: 60 }).withMessage('Usuario inválido')
        .matches(/^[a-zA-Z0-9._-]+$/).withMessage('Usuario solo puede tener letras, números, puntos, guiones'),
    body('password')
        .notEmpty().withMessage('La contraseña es requerida')
        .isLength({ min: 6, max: 100 }).withMessage('Mínimo 6 caracteres'),
    body('rol')
        .isIn(['admin', 'cajero', 'mesero', 'cocina'])
        .withMessage('Rol inválido'),
];

const changePasswordRules = [
    body('password')
        .notEmpty().withMessage('La contraseña es requerida')
        .isLength({ min: 6, max: 100 }).withMessage('Mínimo 6 caracteres'),
];

module.exports = { loginRules, createUsuarioRules, changePasswordRules };
