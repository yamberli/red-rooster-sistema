'use strict';

const pool = require('../../../config/database');

const ProveedorRepository = {

    async findAll() {
        const [rows] = await pool.query(
            'SELECT * FROM proveedores WHERE activo = 1 ORDER BY nombre ASC'
        );
        return rows;
    },

    async findById(id) {
        const [[row]] = await pool.query('SELECT * FROM proveedores WHERE id = ?', [id]);
        return row || null;
    },

    async create({ nombre, telefono, notas }) {
        const [result] = await pool.query(
            'INSERT INTO proveedores (nombre, telefono, notas) VALUES (?, ?, ?)',
            [nombre, telefono || null, notas || null]
        );
        return result.insertId;
    },

    async update(id, { nombre, telefono, notas }) {
        const [result] = await pool.query(
            'UPDATE proveedores SET nombre=?, telefono=?, notas=? WHERE id=?',
            [nombre, telefono || null, notas || null, id]
        );
        return result.affectedRows > 0;
    },

    async toggleActivo(id) {
        const [result] = await pool.query(
            'UPDATE proveedores SET activo = NOT activo WHERE id = ?', [id]
        );
        return result.affectedRows > 0;
    },
};

module.exports = ProveedorRepository;
