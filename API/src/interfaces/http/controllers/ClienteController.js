'use strict';

const ClienteRepository = require('../../../infrastructure/database/repositories/ClienteRepository');
const AppError          = require('../../../shared/AppError');
const HTTP              = require('../../../shared/httpStatus');

const ClienteController = {

    async getAll(req, res, next) {
        try {
            const clientes = await ClienteRepository.findAll({ q: req.query.q || null });
            return res.status(HTTP.OK).json({ success: true, total: clientes.length, clientes });
        } catch (err) { next(err); }
    },

    async getById(req, res, next) {
        try {
            const c = await ClienteRepository.findById(Number(req.params.id));
            if (!c) throw new AppError('Cliente no encontrado', 404, 'CLIENTE_NOT_FOUND');
            const pedidos = await ClienteRepository.getPedidos(c.id);
            return res.status(HTTP.OK).json({ success: true, cliente: { ...c, pedidos } });
        } catch (err) { next(err); }
    },

    async create(req, res, next) {
        try {
            const id = await ClienteRepository.create({
                nombre:    req.body.nombre,
                telefono:  req.body.telefono,
                direccion: req.body.direccion,
            });
            return res.status(HTTP.CREATED).json({ success: true, id });
        } catch (err) { next(err); }
    },

    async update(req, res, next) {
        try {
            const ok = await ClienteRepository.update(Number(req.params.id), {
                nombre:    req.body.nombre,
                telefono:  req.body.telefono,
                direccion: req.body.direccion,
            });
            if (!ok) throw new AppError('Cliente no encontrado', 404, 'CLIENTE_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },
};

module.exports = ClienteController;
