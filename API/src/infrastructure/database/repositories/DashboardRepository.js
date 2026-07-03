'use strict';

const pool = require('../../../config/database');

const DashboardRepository = {

    async getKpisHoy(fecha) {
        const [[row]] = await pool.query(`
            SELECT
                COUNT(*)                                                         AS total_pedidos,
                COALESCE(SUM(total), 0)                                          AS ventas_brutas,
                COALESCE(ROUND(AVG(total), 0), 0)                                AS ticket_promedio,
                COALESCE(SUM(CASE WHEN estado='anulado' THEN 1 ELSE 0 END), 0)  AS pedidos_anulados
            FROM pedidos
            WHERE DATE(fecha) = ? AND estado != 'anulado'
        `, [fecha]);
        return row;
    },

    async getMargenHoy(fecha) {
        const [[row]] = await pool.query(`
            SELECT
                COALESCE(SUM(pi.qty * pi.precio_unit), 0)                       AS ingresos,
                COALESCE(SUM(pi.qty * prod.costo), 0)                           AS costos_estimados,
                COALESCE(SUM(pi.qty * pi.precio_unit)
                         - SUM(pi.qty * prod.costo), 0)                         AS utilidad_bruta,
                ROUND(
                    (1 - SUM(pi.qty * prod.costo)
                         / NULLIF(SUM(pi.qty * pi.precio_unit), 0)) * 100, 2
                )                                                                AS margen_porcentaje
            FROM pedido_items pi
            JOIN pedidos p    ON p.id    = pi.pedido_id
            JOIN productos prod ON prod.id = pi.producto_id
            WHERE DATE(p.fecha) = ? AND p.estado NOT IN ('anulado')
        `, [fecha]);
        return row;
    },

    async getTopProductos(fecha, limit = 5) {
        const [rows] = await pool.query(`
            SELECT
                pi.nombre                                          AS nombre,
                SUM(pi.qty)                                        AS unidades_vendidas,
                SUM(pi.qty * pi.precio_unit)                       AS ingreso_total,
                ROUND(SUM(pi.qty * pi.precio_unit) /
                    NULLIF((SELECT SUM(total) FROM pedidos
                            WHERE DATE(fecha) = ? AND estado != 'anulado'), 0)
                    * 100, 1)                                      AS porcentaje_ventas
            FROM pedido_items pi
            JOIN pedidos p ON p.id = pi.pedido_id
            WHERE DATE(p.fecha) = ? AND p.estado NOT IN ('anulado')
            GROUP BY pi.nombre
            ORDER BY unidades_vendidas DESC
            LIMIT ?
        `, [fecha, fecha, limit]);
        return rows;
    },

    async getVentasPorHora(fecha) {
        const [rows] = await pool.query(`
            SELECT
                HOUR(fecha) AS hora,
                COUNT(*)    AS pedidos,
                SUM(total)  AS ventas
            FROM pedidos
            WHERE DATE(fecha) = ? AND estado != 'anulado'
            GROUP BY HOUR(fecha)
            ORDER BY hora ASC
        `, [fecha]);
        return rows;
    },

    async getEstadoMesas() {
        const [rows] = await pool.query(`
            SELECT estado, COUNT(*) AS cantidad
            FROM mesas WHERE activa = 1
            GROUP BY estado
        `);
        const result = { libre: 0, ocupada: 0, reservada: 0 };
        rows.forEach(r => { result[r.estado] = r.cantidad; });
        return result;
    },

    async getMetodosPago(fecha) {
        const [rows] = await pool.query(`
            SELECT metodo_pago, COUNT(*) AS cantidad, SUM(total) AS total
            FROM pedidos
            WHERE DATE(fecha) = ? AND estado = 'pagado' AND metodo_pago IS NOT NULL
            GROUP BY metodo_pago
            ORDER BY total DESC
        `, [fecha]);
        return rows;
    },

    async getResumenSemanal() {
        const [rows] = await pool.query(`
            SELECT
                DATE(fecha)    AS dia,
                COUNT(*)       AS pedidos,
                SUM(total)     AS ventas
            FROM pedidos
            WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) AND estado != 'anulado'
            GROUP BY DATE(fecha)
            ORDER BY dia ASC
        `);
        return rows;
    },
};

module.exports = DashboardRepository;
