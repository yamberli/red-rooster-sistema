'use strict';

const crearPedidoUseCase      = require('../../../application/pedidos/CrearPedidoUseCase');
const actualizarEstadoUseCase = require('../../../application/pedidos/ActualizarEstadoUseCase');
const PedidoRepository        = require('../../../infrastructure/database/repositories/PedidoRepository');
const AppError                = require('../../../shared/AppError');
const HTTP                    = require('../../../shared/httpStatus');

const PedidoController = {

    async create(req, res, next) {
        try {
            const result = await crearPedidoUseCase({
                tipo:      req.body.tipo,
                mesaId:    req.body.mesaId    || null,
                clienteId: req.body.clienteId || null,
                usuarioId: req.user.sub,
                canal:     req.body.canal     || 'local',
                items:     req.body.items,
            });
            return res.status(HTTP.CREATED).json({ success: true, ...result });
        } catch (err) { next(err); }
    },

    async getAll(req, res, next) {
        try {
            const { estado, tipo, desde, hasta, limit = 50, offset = 0 } = req.query;
            const pedidos = await PedidoRepository.findAll({
                estado:  estado || null,
                tipo:    tipo   || null,
                desde:   desde  || null,
                hasta:   hasta  || null,
                limit:   Math.min(Number(limit), 200),
                offset:  Number(offset),
            });
            return res.status(HTTP.OK).json({ success: true, total: pedidos.length, pedidos });
        } catch (err) { next(err); }
    },

    async getById(req, res, next) {
        try {
            const pedido = await PedidoRepository.findById(Number(req.params.id));
            if (!pedido) throw new AppError('Pedido no encontrado', 404, 'PEDIDO_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true, pedido });
        } catch (err) { next(err); }
    },

    async getKitchen(req, res, next) {
        try {
            const pedidos = await PedidoRepository.findForKitchen();
            return res.status(HTTP.OK).json({ success: true, pedidos });
        } catch (err) { next(err); }
    },

    async updateEstado(req, res, next) {
        try {
            const result = await actualizarEstadoUseCase({
                pedidoId:    Number(req.params.id),
                nuevoEstado: req.body.estado,
                metodoPago:  req.body.metodoPago || null,
                usuarioId:   req.user.sub,
            });
            return res.status(HTTP.OK).json({ success: true, ...result });
        } catch (err) { next(err); }
    },
};

module.exports = PedidoController;
