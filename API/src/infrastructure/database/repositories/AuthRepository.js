'use strict';

const pool = require('../../../config/database');

const AuthRepository = {

    async findByUsuario(usuario) {
        const [[row]] = await pool.query(
            'SELECT id, usuario, nombre, password_hash, rol, activo FROM usuarios WHERE usuario = ? LIMIT 1',
            [usuario]
        );
        return row || null;
    },

    async findById(id) {
        const [[row]] = await pool.query(
            'SELECT id, usuario, nombre, rol, activo FROM usuarios WHERE id = ? LIMIT 1',
            [id]
        );
        return row || null;
    },

    async findAll() {
        const [rows] = await pool.query(
            'SELECT id, usuario, nombre, rol, activo FROM usuarios ORDER BY nombre ASC'
        );
        return rows;
    },

    async create({ usuario, nombre, passwordHash, rol }) {
        const [result] = await pool.query(
            'INSERT INTO usuarios (usuario, nombre, password_hash, rol) VALUES (?, ?, ?, ?)',
            [usuario, nombre, passwordHash, rol || 'cajero']
        );
        return result.insertId;
    },

    async updatePassword(id, passwordHash) {
        await pool.query('UPDATE usuarios SET password_hash = ? WHERE id = ?', [passwordHash, id]);
    },

    async toggleActivo(id) {
        await pool.query('UPDATE usuarios SET activo = NOT activo WHERE id = ?', [id]);
    },
};

module.exports = AuthRepository;
