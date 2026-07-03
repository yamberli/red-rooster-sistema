'use strict';

const router         = require('express').Router();
const AuthController = require('../controllers/AuthController');
const { loginRules, createUsuarioRules, changePasswordRules } = require('../validators/auth.validator');
const { authLimiter } = require('../middleware/security.middleware');
const { requireAuth, requireAdmin } = require('../middleware/auth.middleware');
const validate       = require('../middleware/validate.middleware');

// POST /api/v1/auth/login
router.post('/login', authLimiter, loginRules, validate, AuthController.login);

// GET  /api/v1/auth/me
router.get('/me', requireAuth, AuthController.me);

// --- Gestión de usuarios (admin) ---
// GET  /api/v1/auth/usuarios
router.get('/usuarios', requireAuth, requireAdmin, AuthController.getUsuarios);

// POST /api/v1/auth/usuarios
router.post('/usuarios', requireAuth, requireAdmin, createUsuarioRules, validate, AuthController.createUsuario);

// PATCH /api/v1/auth/usuarios/:id/password
router.patch('/usuarios/:id/password', requireAuth, requireAdmin, changePasswordRules, validate, AuthController.changePassword);

// PATCH /api/v1/auth/usuarios/:id/toggle
router.patch('/usuarios/:id/toggle', requireAuth, requireAdmin, AuthController.toggleUsuario);

module.exports = router;
