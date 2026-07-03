'use strict';

const loginUseCase    = require('../../../application/auth/LoginUseCase');
const AuthRepository  = require('../../../infrastructure/database/repositories/AuthRepository');
const PasswordService = require('../../../infrastructure/security/password.service');
const HTTP            = require('../../../shared/httpStatus');
const AppError        = require('../../../shared/AppError');

const AuthController = {

    async login(req, res, next) {
        try {
            const result = await loginUseCase({
                usuario:  req.body.usuario,
                password: req.body.password,
            });
            return res.status(HTTP.OK).json(result);
        } catch (err) { next(err); }
    },

    async me(req, res) {
        return res.status(HTTP.OK).json({
            id:     req.user.sub,
            nombre: req.user.nombre,
            rol:    req.user.rol,
        });
    },

    async getUsuarios(req, res, next) {
        try {
            const usuarios = await AuthRepository.findAll();
            return res.status(HTTP.OK).json({ success: true, usuarios });
        } catch (err) { next(err); }
    },

    async createUsuario(req, res, next) {
        try {
            const passwordHash = await PasswordService.hash(req.body.password);
            const id = await AuthRepository.create({
                usuario:      req.body.usuario,
                nombre:       req.body.nombre,
                passwordHash,
                rol:          req.body.rol || 'cajero',
            });
            return res.status(HTTP.CREATED).json({ success: true, id });
        } catch (err) { next(err); }
    },

    async changePassword(req, res, next) {
        try {
            const passwordHash = await PasswordService.hash(req.body.password);
            await AuthRepository.updatePassword(Number(req.params.id), passwordHash);
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },

    async toggleUsuario(req, res, next) {
        try {
            await AuthRepository.toggleActivo(Number(req.params.id));
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },
};

module.exports = AuthController;
