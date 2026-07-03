'use strict';

const PreparacionRepository = require('../../../infrastructure/database/repositories/PreparacionRepository');
const AppError              = require('../../../shared/AppError');
const HTTP                  = require('../../../shared/httpStatus');

const PreparacionController = {

    async getAll(req, res, next) {
        try {
            const preparaciones = await PreparacionRepository.findAll();
            return res.status(HTTP.OK).json({ success: true, total: preparaciones.length, preparaciones });
        } catch (err) { next(err); }
    },

    async getById(req, res, next) {
        try {
            const p = await PreparacionRepository.findById(Number(req.params.id));
            if (!p) throw new AppError('Preparación no encontrada', 404, 'PREP_NOT_FOUND');
            const insumos = await PreparacionRepository.getInsumos(p.id);
            return res.status(HTTP.OK).json({ success: true, preparacion: { ...p, insumos } });
        } catch (err) { next(err); }
    },

    async create(req, res, next) {
        try {
            const id = await PreparacionRepository.create({
                insumoProduceId: req.body.insumoProduceId,
                nombre:          req.body.nombre,
                costoLote:       req.body.costoLote,
                rindeUnidades:   req.body.rindeUnidades,
            });
            return res.status(HTTP.CREATED).json({ success: true, id });
        } catch (err) { next(err); }
    },

    async update(req, res, next) {
        try {
            const ok = await PreparacionRepository.update(Number(req.params.id), {
                nombre:        req.body.nombre,
                costoLote:     req.body.costoLote,
                rindeUnidades: req.body.rindeUnidades,
            });
            if (!ok) throw new AppError('Preparación no encontrada', 404, 'PREP_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },

    async delete(req, res, next) {
        try {
            const ok = await PreparacionRepository.delete(Number(req.params.id));
            if (!ok) throw new AppError('Preparación no encontrada', 404, 'PREP_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },

    async addInsumo(req, res, next) {
        try {
            await PreparacionRepository.addInsumo(
                Number(req.params.id), req.body.insumoId, req.body.cantidad
            );
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },

    async removeInsumo(req, res, next) {
        try {
            await PreparacionRepository.removeInsumo(Number(req.params.id), Number(req.params.insumoId));
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },
};

module.exports = PreparacionController;
