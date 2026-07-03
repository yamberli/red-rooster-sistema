'use strict';

const ProductoRepository = require('../../../infrastructure/database/repositories/ProductoRepository');
const AppError           = require('../../../shared/AppError');
const HTTP               = require('../../../shared/httpStatus');

const ProductoController = {

    async getAll(req, res, next) {
        try {
            const { categoriaId, q, incluir_inactivos } = req.query;
            const isAdmin = req.user.rol === 'admin';
            const productos = await ProductoRepository.findAll({
                soloActivos: !isAdmin || incluir_inactivos !== '1',
                categoriaId: categoriaId || null,
                q:           q || null,
            });
            return res.status(HTTP.OK).json({ success: true, total: productos.length, productos });
        } catch (err) { next(err); }
    },

    async getCategorias(req, res, next) {
        try {
            const categorias = await ProductoRepository.getCategorias();
            return res.status(HTTP.OK).json({ success: true, categorias });
        } catch (err) { next(err); }
    },

    async getMargenes(req, res, next) {
        try {
            const margenes = await ProductoRepository.getMargenes();
            return res.status(HTTP.OK).json({ success: true, total: margenes.length, margenes });
        } catch (err) { next(err); }
    },

    async getById(req, res, next) {
        try {
            const producto = await ProductoRepository.findById(Number(req.params.id));
            if (!producto) throw new AppError('Producto no encontrado', 404, 'PRODUCTO_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true, producto });
        } catch (err) { next(err); }
    },

    async create(req, res, next) {
        try {
            const id = await ProductoRepository.create({
                categoriaId: req.body.categoriaId,
                nombre:      req.body.nombre,
                descripcion: req.body.descripcion,
                precio:      req.body.precio,
                costo:       req.body.costo,
                esPromo:     req.body.esPromo,
            });
            return res.status(HTTP.CREATED).json({ success: true, id });
        } catch (err) { next(err); }
    },

    async update(req, res, next) {
        try {
            const ok = await ProductoRepository.update(Number(req.params.id), {
                categoriaId: req.body.categoriaId,
                nombre:      req.body.nombre,
                descripcion: req.body.descripcion,
                precio:      req.body.precio,
                costo:       req.body.costo,
                esPromo:     req.body.esPromo,
            });
            if (!ok) throw new AppError('Producto no encontrado', 404, 'PRODUCTO_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },

    async toggle(req, res, next) {
        try {
            const ok = await ProductoRepository.toggleActivo(Number(req.params.id));
            if (!ok) throw new AppError('Producto no encontrado', 404, 'PRODUCTO_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },
};

module.exports = ProductoController;
