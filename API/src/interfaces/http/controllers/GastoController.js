'use strict';

const GastoRepository = require('../../../infrastructure/database/repositories/GastoRepository');
const AppError        = require('../../../shared/AppError');
const HTTP            = require('../../../shared/httpStatus');

const GastoController = {

    async getAll(req, res, next) {
        try {
            const gastos = await GastoRepository.findAll({
                desde:     req.query.desde || null,
                hasta:     req.query.hasta || null,
                categoria: req.query.categoria || null,
            });
            return res.status(HTTP.OK).json({ success: true, total: gastos.length, gastos });
        } catch (err) { next(err); }
    },

    async getById(req, res, next) {
        try {
            const g = await GastoRepository.findById(Number(req.params.id));
            if (!g) throw new AppError('Gasto no encontrado', 404, 'GASTO_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true, gasto: g });
        } catch (err) { next(err); }
    },

    async create(req, res, next) {
        try {
            const id = await GastoRepository.create({
                concepto:  req.body.concepto,
                categoria: req.body.categoria,
                monto:     req.body.monto,
                fecha:     req.body.fecha,
            });
            return res.status(HTTP.CREATED).json({ success: true, id });
        } catch (err) { next(err); }
    },

    async update(req, res, next) {
        try {
            const ok = await GastoRepository.update(Number(req.params.id), {
                concepto:  req.body.concepto,
                categoria: req.body.categoria,
                monto:     req.body.monto,
                fecha:     req.body.fecha,
            });
            if (!ok) throw new AppError('Gasto no encontrado', 404, 'GASTO_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },

    async delete(req, res, next) {
        try {
            const ok = await GastoRepository.delete(Number(req.params.id));
            if (!ok) throw new AppError('Gasto no encontrado', 404, 'GASTO_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },

    async getTotalesPorCategoria(req, res, next) {
        try {
            const totales = await GastoRepository.getTotalesPorCategoria({
                desde: req.query.desde || null,
                hasta: req.query.hasta || null,
            });
            return res.status(HTTP.OK).json({ success: true, totales });
        } catch (err) { next(err); }
    },
};

module.exports = GastoController;
