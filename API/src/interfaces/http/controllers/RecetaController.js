'use strict';

const RecetaRepository   = require('../../../infrastructure/database/repositories/RecetaRepository');
const ProductoRepository = require('../../../infrastructure/database/repositories/ProductoRepository');
const AppError           = require('../../../shared/AppError');
const HTTP               = require('../../../shared/httpStatus');

const RecetaController = {

    async getByProducto(req, res, next) {
        try {
            const productoId = Number(req.params.productoId);
            const producto   = await ProductoRepository.findById(productoId);
            if (!producto) throw new AppError('Producto no encontrado', 404, 'PRODUCTO_NOT_FOUND');

            const lineas = await RecetaRepository.findByProducto(productoId);
            const costoTotal = lineas.reduce((sum, l) => sum + parseFloat(l.costo_linea), 0);

            return res.status(HTTP.OK).json({ success: true, producto: producto.nombre, lineas, costo_total: costoTotal });
        } catch (err) { next(err); }
    },

    // POST /recetas/:productoId  body: [{ insumoId, cantidad }]
    async bulkUpsert(req, res, next) {
        try {
            const productoId = Number(req.params.productoId);
            const lineas     = req.body.lineas || [];

            for (const l of lineas) {
                if (!l.insumoId || !l.cantidad) continue;
                await RecetaRepository.upsert(productoId, l.insumoId, l.cantidad);
            }
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },

    async deleteLine(req, res, next) {
        try {
            const ok = await RecetaRepository.deleteLine(
                Number(req.params.productoId),
                Number(req.params.insumoId)
            );
            if (!ok) throw new AppError('Línea de receta no encontrada', 404, 'RECETA_LINE_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },

    async resetReceta(req, res, next) {
        try {
            await RecetaRepository.deleteByProducto(Number(req.params.productoId));
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },
};

module.exports = RecetaController;
