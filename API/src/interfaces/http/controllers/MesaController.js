'use strict';

const MesaRepository = require('../../../infrastructure/database/repositories/MesaRepository');
const AppError       = require('../../../shared/AppError');
const HTTP           = require('../../../shared/httpStatus');

const ESTADOS_VALIDOS = ['libre', 'ocupada', 'reservada'];

const MesaController = {

    async getAll(req, res, next) {
        try {
            const mesas = await MesaRepository.findAll();
            return res.status(HTTP.OK).json({ success: true, total: mesas.length, mesas });
        } catch (err) { next(err); }
    },

    async create(req, res, next) {
        try {
            const numero = req.body.numero || await MesaRepository.getNextNumero();
            const id     = await MesaRepository.create({
                numero,
                capacidad: req.body.capacidad || 4,
                zona:      req.body.zona || 'salon',
            });
            return res.status(HTTP.CREATED).json({ success: true, id, numero });
        } catch (err) { next(err); }
    },

    async update(req, res, next) {
        try {
            const ok = await MesaRepository.update(Number(req.params.id), {
                numero:    req.body.numero,
                capacidad: req.body.capacidad,
                zona:      req.body.zona,
            });
            if (!ok) throw new AppError('Mesa no encontrada', 404, 'MESA_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },

    async updateEstado(req, res, next) {
        try {
            if (!ESTADOS_VALIDOS.includes(req.body.estado)) {
                throw new AppError(`Estado inválido. Valores: ${ESTADOS_VALIDOS.join(', ')}`, 422, 'INVALID_MESA_STATE');
            }
            const ok = await MesaRepository.updateEstado(Number(req.params.id), req.body.estado);
            if (!ok) throw new AppError('Mesa no encontrada', 404, 'MESA_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },
};

module.exports = MesaController;
