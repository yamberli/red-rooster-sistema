'use strict';

const pool = require('../../../config/database');

const ReservaRepository = {

    async findAll({ fecha = null, estado = null } = {}) {
        const conditions = [];
        const params     = [];

        if (fecha)  { conditions.push('r.fecha = ?');    params.push(fecha); }
        if (estado) { conditions.push('r.estado = ?');   params.push(estado); }

        const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

        const [rows] = await pool.query(
            `SELECT r.*, m.numero AS mesa_numero
             FROM reservas r
             LEFT JOIN mesas m ON m.id = r.mesa_id
             ${where}
             ORDER BY r.fecha ASC, r.hora ASC`,
            params
        );
        return rows;
    },

    async findById(id) {
        const [[row]] = await pool.query(
            `SELECT r.*, m.numero AS mesa_numero
             FROM reservas r LEFT JOIN mesas m ON m.id = r.mesa_id
             WHERE r.id = ?`,
            [id]
        );
        return row || null;
    },

    async create({ clienteNombre, telefono, mesaId, fecha, hora, personas, origen }) {
        const [result] = await pool.query(
            `INSERT INTO reservas (cliente_nombre, telefono, mesa_id, fecha, hora, personas, origen, estado)
             VALUES (?, ?, ?, ?, ?, ?, ?, 'pendiente')`,
            [clienteNombre, telefono || null, mesaId || null, fecha, hora, personas || 2, origen || 'local']
        );
        return result.insertId;
    },

    async updateEstado(id, estado) {
        const [result] = await pool.query(
            'UPDATE reservas SET estado = ? WHERE id = ?', [estado, id]
        );
        return result.affectedRows > 0;
    },

    async update(id, { clienteNombre, telefono, mesaId, fecha, hora, personas }) {
        const [result] = await pool.query(
            'UPDATE reservas SET cliente_nombre=?, telefono=?, mesa_id=?, fecha=?, hora=?, personas=? WHERE id=?',
            [clienteNombre, telefono || null, mesaId || null, fecha, hora, personas || 2, id]
        );
        return result.affectedRows > 0;
    },

    async delete(id) {
        const [result] = await pool.query('DELETE FROM reservas WHERE id = ?', [id]);
        return result.affectedRows > 0;
    },
};

module.exports = ReservaRepository;
