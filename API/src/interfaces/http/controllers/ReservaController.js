'use strict';

const ReservaRepository = require('../../../infrastructure/database/repositories/ReservaRepository');
const AppError          = require('../../../shared/AppError');
const HTTP              = require('../../../shared/httpStatus');

const ReservaController = {

    async getAll(req, res, next) {
        try {
            const reservas = await ReservaRepository.findAll({
                fecha:  req.query.fecha || null,
                estado: req.query.estado || null,
            });
            return res.status(HTTP.OK).json({ success: true, total: reservas.length, reservas });
        } catch (err) { next(err); }
    },

    async getById(req, res, next) {
        try {
            const r = await ReservaRepository.findById(Number(req.params.id));
            if (!r) throw new AppError('Reserva no encontrada', 404, 'RESERVA_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true, reserva: r });
        } catch (err) { next(err); }
    },

    async create(req, res, next) {
        try {
            const id = await ReservaRepository.create({
                clienteNombre: req.body.clienteNombre,
                telefono:      req.body.telefono,
                mesaId:        req.body.mesaId,
                fecha:         req.body.fecha,
                hora:          req.body.hora,
                personas:      req.body.personas,
                origen:        req.body.origen || 'local',
            });
            return res.status(HTTP.CREATED).json({ success: true, id });
        } catch (err) { next(err); }
    },

    async update(req, res, next) {
        try {
            const ok = await ReservaRepository.update(Number(req.params.id), {
                clienteNombre: req.body.clienteNombre,
                telefono:      req.body.telefono,
                mesaId:        req.body.mesaId,
                fecha:         req.body.fecha,
                hora:          req.body.hora,
                personas:      req.body.personas,
            });
            if (!ok) throw new AppError('Reserva no encontrada', 404, 'RESERVA_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },

    async updateEstado(req, res, next) {
        try {
            const ok = await ReservaRepository.updateEstado(
                Number(req.params.id),
                req.body.estado
            );
            if (!ok) throw new AppError('Reserva no encontrada', 404, 'RESERVA_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },

    async delete(req, res, next) {
        try {
            const ok = await ReservaRepository.delete(Number(req.params.id));
            if (!ok) throw new AppError('Reserva no encontrada', 404, 'RESERVA_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },
};

module.exports = ReservaController;
