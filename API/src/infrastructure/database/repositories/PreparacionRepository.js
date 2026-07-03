'use strict';

const pool = require('../../../config/database');

const PreparacionRepository = {

    async findAll() {
        const [rows] = await pool.query(
            `SELECT p.*, i.nombre AS insumo_produce_nombre, i.unidad
             FROM preparaciones p
             JOIN insumos i ON i.id = p.insumo_produce_id
             ORDER BY p.nombre ASC`
        );
        return rows;
    },

    async findById(id) {
        const [[row]] = await pool.query(
            `SELECT p.*, i.nombre AS insumo_produce_nombre, i.unidad
             FROM preparaciones p
             JOIN insumos i ON i.id = p.insumo_produce_id
             WHERE p.id = ?`,
            [id]
        );
        return row || null;
    },

    async create({ insumoProduceId, nombre, costoLote, rindeUnidades }) {
        const [result] = await pool.query(
            'INSERT INTO preparaciones (insumo_produce_id, nombre, costo_lote, rinde_unidades) VALUES (?,?,?,?)',
            [insumoProduceId, nombre, costoLote || 0, rindeUnidades]
        );
        return result.insertId;
    },

    async update(id, { nombre, costoLote, rindeUnidades }) {
        const [result] = await pool.query(
            'UPDATE preparaciones SET nombre=?, costo_lote=?, rinde_unidades=? WHERE id=?',
            [nombre, costoLote || 0, rindeUnidades, id]
        );
        return result.affectedRows > 0;
    },

    async delete(id) {
        const [result] = await pool.query('DELETE FROM preparaciones WHERE id = ?', [id]);
        return result.affectedRows > 0;
    },

    async getInsumos(preparacionId) {
        const [rows] = await pool.query(
            `SELECT pi.*, i.nombre AS insumo_nombre, i.unidad, i.costo_unidad
             FROM prep_insumos pi
             JOIN insumos i ON i.id = pi.insumo_id
             WHERE pi.preparacion_id = ?`,
            [preparacionId]
        );
        return rows;
    },

    async addInsumo(preparacionId, insumoId, cantidad) {
        await pool.query(
            `INSERT INTO prep_insumos (preparacion_id, insumo_id, cantidad)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE cantidad = VALUES(cantidad)`,
            [preparacionId, insumoId, cantidad]
        );
    },

    async removeInsumo(preparacionId, insumoId) {
        const [result] = await pool.query(
            'DELETE FROM prep_insumos WHERE preparacion_id = ? AND insumo_id = ?',
            [preparacionId, insumoId]
        );
        return result.affectedRows > 0;
    },
};

module.exports = PreparacionRepository;
