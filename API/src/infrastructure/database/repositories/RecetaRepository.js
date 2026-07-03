'use strict';

const pool = require('../../../config/database');

const RecetaRepository = {

    async findByProducto(productoId) {
        const [rows] = await pool.query(
            `SELECT r.id, r.insumo_id, r.cantidad,
                    i.nombre AS insumo_nombre, i.unidad, i.costo_unidad,
                    ROUND(r.cantidad * i.costo_unidad, 2) AS costo_linea
             FROM recetas r
             JOIN insumos i ON i.id = r.insumo_id
             WHERE r.producto_id = ?
             ORDER BY i.nombre ASC`,
            [productoId]
        );
        return rows;
    },

    async upsert(productoId, insumoId, cantidad) {
        await pool.query(
            `INSERT INTO recetas (producto_id, insumo_id, cantidad)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE cantidad = VALUES(cantidad)`,
            [productoId, insumoId, cantidad]
        );
    },

    async deleteLine(productoId, insumoId) {
        const [result] = await pool.query(
            'DELETE FROM recetas WHERE producto_id = ? AND insumo_id = ?',
            [productoId, insumoId]
        );
        return result.affectedRows > 0;
    },

    async deleteByProducto(productoId) {
        await pool.query('DELETE FROM recetas WHERE producto_id = ?', [productoId]);
    },
};

module.exports = RecetaRepository;
