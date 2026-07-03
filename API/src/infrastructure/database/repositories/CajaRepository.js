'use strict';

const pool = require('../../../config/database');

const CajaRepository = {

    async findTurnoActivo() {
        const [[row]] = await pool.query(`
            SELECT t.*,
                   COALESCE(SUM(CASE WHEN tx.tipo='ingreso' THEN tx.monto ELSE 0 END), 0) AS total_ingresos,
                   COALESCE(SUM(CASE WHEN tx.tipo='egreso'  THEN tx.monto ELSE 0 END), 0) AS total_egresos,
                   COUNT(tx.id) AS total_transacciones
            FROM turnos_caja t
            LEFT JOIN transacciones tx ON tx.turno_id = t.id
            WHERE t.estado = 'abierto'
            GROUP BY t.id LIMIT 1
        `);
        return row || null;
    },

    async abrirTurno({ usuarioId, baseCaja }) {
        const hoy = new Date().toISOString().split('T')[0];
        const [result] = await pool.query(
            `INSERT INTO turnos_caja (usuario_id, fecha, apertura, base_caja, estado)
             VALUES (?, ?, NOW(), ?, 'abierto')`,
            [usuarioId || null, hoy, baseCaja || 0]
        );
        return result.insertId;
    },

    async cerrarTurno(turnoId) {
        await pool.query(
            `UPDATE turnos_caja SET estado='cerrado', cierre=NOW() WHERE id=?`,
            [turnoId]
        );
    },

    async getTurnoConTransacciones(turnoId) {
        const [[turno]] = await pool.query('SELECT * FROM turnos_caja WHERE id = ?', [turnoId]);
        if (!turno) return null;
        const [transacciones] = await pool.query(
            'SELECT * FROM transacciones WHERE turno_id = ? ORDER BY fecha ASC',
            [turnoId]
        );
        turno.transacciones = transacciones;
        return turno;
    },

    async createTransaccion({ turnoId, pedidoId, concepto, tipo, monto, metodoPago }, conn = pool) {
        const [result] = await conn.query(
            `INSERT INTO transacciones (turno_id, pedido_id, fecha, concepto, tipo, monto, metodo_pago)
             VALUES (?, ?, NOW(), ?, ?, ?, ?)`,
            [turnoId, pedidoId || null, concepto || null, tipo, monto, metodoPago || null]
        );
        return result.insertId;
    },

    async getHistorial(limit = 7) {
        const [rows] = await pool.query(`
            SELECT t.id, t.fecha, t.apertura, t.cierre, t.estado, t.base_caja,
                   u.nombre AS usuario_nombre,
                   COALESCE(SUM(CASE WHEN tx.tipo='ingreso' THEN tx.monto ELSE 0 END), 0) AS total_ingresos,
                   COALESCE(SUM(CASE WHEN tx.tipo='egreso'  THEN tx.monto ELSE 0 END), 0) AS total_egresos
            FROM turnos_caja t
            LEFT JOIN usuarios u    ON u.id  = t.usuario_id
            LEFT JOIN transacciones tx ON tx.turno_id = t.id
            GROUP BY t.id
            ORDER BY t.fecha DESC LIMIT ?
        `, [limit]);
        return rows;
    },
};

module.exports = CajaRepository;
