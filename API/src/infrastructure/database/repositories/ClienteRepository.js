'use strict';

const pool = require('../../../config/database');

const ClienteRepository = {

    async findAll({ q = null } = {}) {
        const where  = q ? 'WHERE nombre LIKE ? OR telefono LIKE ?' : '';
        const params = q ? [`%${q}%`, `%${q}%`] : [];
        const [rows] = await pool.query(
            `SELECT * FROM clientes ${where} ORDER BY nombre ASC`,
            params
        );
        return rows;
    },

    async findById(id) {
        const [[row]] = await pool.query('SELECT * FROM clientes WHERE id = ?', [id]);
        return row || null;
    },

    async findByTelefono(telefono) {
        const [[row]] = await pool.query(
            'SELECT * FROM clientes WHERE telefono = ? LIMIT 1', [telefono]
        );
        return row || null;
    },

    async create({ nombre, telefono, direccion }) {
        const [result] = await pool.query(
            'INSERT INTO clientes (nombre, telefono, direccion, primer_pedido) VALUES (?, ?, ?, CURDATE())',
            [nombre, telefono || null, direccion || null]
        );
        return result.insertId;
    },

    async update(id, { nombre, telefono, direccion }) {
        const [result] = await pool.query(
            'UPDATE clientes SET nombre=?, telefono=?, direccion=? WHERE id=?',
            [nombre, telefono || null, direccion || null, id]
        );
        return result.affectedRows > 0;
    },

    async updateUltimoPedido(id) {
        await pool.query('UPDATE clientes SET ultimo_pedido = CURDATE() WHERE id = ?', [id]);
    },

    async getPedidos(clienteId) {
        const [rows] = await pool.query(
            `SELECT p.id, p.tipo, p.total, p.estado, p.fecha
             FROM pedidos p WHERE p.cliente_id = ?
             ORDER BY p.fecha DESC LIMIT 20`,
            [clienteId]
        );
        return rows;
    },
};

module.exports = ClienteRepository;
