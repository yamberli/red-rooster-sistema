'use strict';

const InventarioRepository = require('../../../infrastructure/database/repositories/InventarioRepository');
const AppError             = require('../../../shared/AppError');
const HTTP                 = require('../../../shared/httpStatus');

const InventarioController = {

    async getAll(req, res, next) {
        try {
            const items = await InventarioRepository.findAll({
                soloAlertas: req.query.alertas === '1',
            });
            return res.status(HTTP.OK).json({ success: true, total: items.length, items });
        } catch (err) { next(err); }
    },

    async getById(req, res, next) {
        try {
            const item = await InventarioRepository.findById(Number(req.params.id));
            if (!item) throw new AppError('Insumo no encontrado', 404, 'INSUMO_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true, item });
        } catch (err) { next(err); }
    },

    async create(req, res, next) {
        try {
            const id = await InventarioRepository.create({
                nombre:        req.body.nombre,
                unidad:        req.body.unidad,
                costoUnidad:   req.body.costoUnidad,
                proveedorId:   req.body.proveedorId,
                stockMinimo:   req.body.stockMinimo,
                stockCritico:  req.body.stockCritico,
                esPreparacion: req.body.esPreparacion,
            });
            return res.status(HTTP.CREATED).json({ success: true, id });
        } catch (err) { next(err); }
    },

    async update(req, res, next) {
        try {
            const ok = await InventarioRepository.update(Number(req.params.id), {
                nombre:       req.body.nombre,
                unidad:       req.body.unidad,
                costoUnidad:  req.body.costoUnidad,
                proveedorId:  req.body.proveedorId,
                stockMinimo:  req.body.stockMinimo,
                stockCritico: req.body.stockCritico,
            });
            if (!ok) throw new AppError('Insumo no encontrado', 404, 'INSUMO_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },

    async registrarMovimiento(req, res, next) {
        try {
            const result = await InventarioRepository.registrarMovimientoManual({
                insumoId:  Number(req.body.insumoId),
                tipo:      req.body.tipo,
                cantidad:  Number(req.body.cantidad),
                motivo:    req.body.motivo,
                usuarioId: req.user.sub,
            });
            if (!result) throw new AppError('Insumo no encontrado', 404, 'INSUMO_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true, ...result });
        } catch (err) { next(err); }
    },

    async getMovimientos(req, res, next) {
        try {
            const movimientos = await InventarioRepository.getMovimientos(
                Number(req.params.id),
                Number(req.query.limit) || 30
            );
            return res.status(HTTP.OK).json({ success: true, movimientos });
        } catch (err) { next(err); }
    },
};

module.exports = InventarioController;
