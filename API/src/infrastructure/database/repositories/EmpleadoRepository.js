'use strict';

const pool = require('../../../config/database');

const EmpleadoRepository = {

    async findAll() {
        const [rows] = await pool.query(
            'SELECT * FROM empleados WHERE activo = 1 ORDER BY nombre ASC'
        );
        return rows;
    },

    async findById(id) {
        const [[row]] = await pool.query('SELECT * FROM empleados WHERE id = ?', [id]);
        return row || null;
    },

    async create({ nombre, cargo, cedula, salario, horaEntrada, horaSalida }) {
        const [result] = await pool.query(
            'INSERT INTO empleados (nombre, cargo, cedula, salario, hora_entrada, hora_salida) VALUES (?,?,?,?,?,?)',
            [nombre, cargo || null, cedula || null, salario || null, horaEntrada || null, horaSalida || null]
        );
        return result.insertId;
    },

    async update(id, { nombre, cargo, cedula, salario, horaEntrada, horaSalida }) {
        const [result] = await pool.query(
            'UPDATE empleados SET nombre=?, cargo=?, cedula=?, salario=?, hora_entrada=?, hora_salida=? WHERE id=?',
            [nombre, cargo || null, cedula || null, salario || null, horaEntrada || null, horaSalida || null, id]
        );
        return result.affectedRows > 0;
    },

    async toggleActivo(id) {
        const [result] = await pool.query('UPDATE empleados SET activo = NOT activo WHERE id = ?', [id]);
        return result.affectedRows > 0;
    },

    async registrarAsistencia({ empleadoId, tipo }) {
        const hoy  = new Date().toISOString().split('T')[0];
        const hora = new Date().toTimeString().split(' ')[0];
        const [result] = await pool.query(
            'INSERT INTO asistencias (empleado_id, fecha, hora, tipo) VALUES (?, ?, ?, ?)',
            [empleadoId, hoy, hora, tipo]
        );
        return result.insertId;
    },

    async getAsistencias({ empleadoId, desde, hasta }) {
        const conditions = [];
        const params     = [];

        if (empleadoId) { conditions.push('a.empleado_id = ?'); params.push(empleadoId); }
        if (desde)      { conditions.push('a.fecha >= ?');       params.push(desde); }
        if (hasta)      { conditions.push('a.fecha <= ?');       params.push(hasta); }

        const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

        const [rows] = await pool.query(
            `SELECT a.*, e.nombre AS empleado_nombre
             FROM asistencias a
             JOIN empleados e ON e.id = a.empleado_id
             ${where}
             ORDER BY a.fecha DESC, a.hora DESC`,
            params
        );
        return rows;
    },
};

module.exports = EmpleadoRepository;
