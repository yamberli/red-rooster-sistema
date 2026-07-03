'use strict';

const ProveedorRepository = require('../../../infrastructure/database/repositories/ProveedorRepository');
const AppError            = require('../../../shared/AppError');
const HTTP                = require('../../../shared/httpStatus');

const ProveedorController = {

    async getAll(req, res, next) {
        try {
            const proveedores = await ProveedorRepository.findAll();
            return res.status(HTTP.OK).json({ success: true, total: proveedores.length, proveedores });
        } catch (err) { next(err); }
    },

    async getById(req, res, next) {
        try {
            const p = await ProveedorRepository.findById(Number(req.params.id));
            if (!p) throw new AppError('Proveedor no encontrado', 404, 'PROVEEDOR_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true, proveedor: p });
        } catch (err) { next(err); }
    },

    async create(req, res, next) {
        try {
            const id = await ProveedorRepository.create({
                nombre:   req.body.nombre,
                telefono: req.body.telefono,
                notas:    req.body.notas,
            });
            return res.status(HTTP.CREATED).json({ success: true, id });
        } catch (err) { next(err); }
    },

    async update(req, res, next) {
        try {
            const ok = await ProveedorRepository.update(Number(req.params.id), {
                nombre:   req.body.nombre,
                telefono: req.body.telefono,
                notas:    req.body.notas,
            });
            if (!ok) throw new AppError('Proveedor no encontrado', 404, 'PROVEEDOR_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },

    async toggle(req, res, next) {
        try {
            await ProveedorRepository.toggleActivo(Number(req.params.id));
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },
};

module.exports = ProveedorController;
