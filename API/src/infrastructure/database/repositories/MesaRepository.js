'use strict';

const pool = require('../../../config/database');

const MesaRepository = {

    async findAll() {
        const [rows] = await pool.query(`
            SELECT m.*,
                   COUNT(p.id) AS pedidos_activos
            FROM mesas m
            LEFT JOIN pedidos p ON p.mesa_id = m.id
                AND p.estado IN ('abierto', 'en_cocina', 'servido')
            WHERE m.activa = 1
            GROUP BY m.id
            ORDER BY m.numero ASC
        `);
        return rows;
    },

    async findById(id) {
        const [[row]] = await pool.query('SELECT * FROM mesas WHERE id = ?', [id]);
        return row || null;
    },

    async create({ numero, capacidad, zona }) {
        const [result] = await pool.query(
            'INSERT INTO mesas (numero, capacidad, zona) VALUES (?, ?, ?)',
            [numero, capacidad || 4, zona || 'salon']
        );
        return result.insertId;
    },

    async update(id, { numero, capacidad, zona }) {
        const [result] = await pool.query(
            'UPDATE mesas SET numero=?, capacidad=?, zona=? WHERE id=?',
            [numero, capacidad || 4, zona || 'salon', id]
        );
        return result.affectedRows > 0;
    },

    async updateEstado(id, estado, conn = pool) {
        const [result] = await conn.query(
            'UPDATE mesas SET estado = ? WHERE id = ?', [estado, id]
        );
        return result.affectedRows > 0;
    },

    async getNextNumero() {
        const [[{ max_num }]] = await pool.query(
            'SELECT COALESCE(MAX(numero), 0) AS max_num FROM mesas'
        );
        return max_num + 1;
    },
};

module.exports = MesaRepository;
