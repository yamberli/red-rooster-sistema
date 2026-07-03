'use strict';

const pool = require('../../../config/database');

const GastoRepository = {

    async findAll({ desde = null, hasta = null, categoria = null } = {}) {
        const conditions = [];
        const params     = [];

        if (desde)     { conditions.push('fecha >= ?');      params.push(desde); }
        if (hasta)     { conditions.push('fecha <= ?');      params.push(hasta); }
        if (categoria) { conditions.push('categoria = ?');   params.push(categoria); }

        const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

        const [rows] = await pool.query(
            `SELECT * FROM gastos ${where} ORDER BY fecha DESC, id DESC`,
            params
        );
        return rows;
    },

    async findById(id) {
        const [[row]] = await pool.query('SELECT * FROM gastos WHERE id = ?', [id]);
        return row || null;
    },

    async create({ fecha, concepto, categoria, monto }) {
        const [result] = await pool.query(
            'INSERT INTO gastos (fecha, concepto, categoria, monto) VALUES (?, ?, ?, ?)',
            [fecha || new Date().toISOString().split('T')[0], concepto, categoria || null, monto]
        );
        return result.insertId;
    },

    async update(id, { fecha, concepto, categoria, monto }) {
        const [result] = await pool.query(
            'UPDATE gastos SET fecha=?, concepto=?, categoria=?, monto=? WHERE id=?',
            [fecha, concepto, categoria || null, monto, id]
        );
        return result.affectedRows > 0;
    },

    async delete(id) {
        const [result] = await pool.query('DELETE FROM gastos WHERE id = ?', [id]);
        return result.affectedRows > 0;
    },

    async getTotalesPorCategoria({ desde, hasta } = {}) {
        const conditions = [];
        const params     = [];
        if (desde) { conditions.push('fecha >= ?'); params.push(desde); }
        if (hasta) { conditions.push('fecha <= ?'); params.push(hasta); }
        const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

        const [rows] = await pool.query(
            `SELECT categoria, SUM(monto) AS total, COUNT(*) AS cantidad
             FROM gastos ${where}
             GROUP BY categoria ORDER BY total DESC`,
            params
        );
        return rows;
    },
};

module.exports = GastoRepository;
