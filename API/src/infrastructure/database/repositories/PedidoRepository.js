'use strict';

const pool = require('../../../config/database');

const PedidoRepository = {

    async create({ tipo, mesaId, clienteId, usuarioId, turnoId, canal, total }, conn = pool) {
        const [result] = await conn.query(
            `INSERT INTO pedidos (mesa_id, cliente_id, usuario_id, turno_id, tipo, canal, total, estado, fecha)
             VALUES (?, ?, ?, ?, ?, ?, ?, 'abierto', NOW())`,
            [mesaId || null, clienteId || null, usuarioId || null, turnoId || null,
             tipo, canal || 'local', total || 0]
        );
        return result.insertId;
    },

    async createItems(pedidoId, items, conn = pool) {
        if (!items.length) return;
        const values = items.map(i => [pedidoId, i.productoId, i.nombre, i.qty, i.precioUnit]);
        await conn.query(
            'INSERT INTO pedido_items (pedido_id, producto_id, nombre, qty, precio_unit) VALUES ?',
            [values]
        );
    },

    async findAll({ estado = null, tipo = null, desde = null, hasta = null, limit = 50, offset = 0 } = {}) {
        const conditions = [];
        const params     = [];

        if (estado) { conditions.push('p.estado = ?');           params.push(estado); }
        if (tipo)   { conditions.push('p.tipo = ?');             params.push(tipo);   }
        if (desde)  { conditions.push('DATE(p.fecha) >= ?');     params.push(desde);  }
        if (hasta)  { conditions.push('DATE(p.fecha) <= ?');     params.push(hasta);  }

        const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

        const [rows] = await pool.query(`
            SELECT p.id, p.tipo, p.canal, p.estado, p.total, p.metodo_pago,
                   p.mesa_id, m.numero AS mesa_numero, p.fecha, p.pagado_en,
                   c.nombre AS cliente_nombre
            FROM pedidos p
            LEFT JOIN mesas m    ON m.id = p.mesa_id
            LEFT JOIN clientes c ON c.id = p.cliente_id
            ${where}
            ORDER BY p.fecha DESC
            LIMIT ? OFFSET ?
        `, [...params, limit, offset]);
        return rows;
    },

    async findById(id) {
        const [[pedido]] = await pool.query(
            `SELECT p.*, m.numero AS mesa_numero, c.nombre AS cliente_nombre
             FROM pedidos p
             LEFT JOIN mesas m    ON m.id = p.mesa_id
             LEFT JOIN clientes c ON c.id = p.cliente_id
             WHERE p.id = ?`,
            [id]
        );
        if (!pedido) return null;

        const [items] = await pool.query(
            'SELECT * FROM pedido_items WHERE pedido_id = ? ORDER BY id',
            [id]
        );
        pedido.items = items;
        return pedido;
    },

    async findForKitchen() {
        const [rows] = await pool.query(`
            SELECT
                p.id, p.tipo, p.estado,
                p.mesa_id, m.numero AS mesa_numero, p.fecha,
                TIMESTAMPDIFF(MINUTE, p.fecha, NOW()) AS minutos_transcurridos,
                JSON_ARRAYAGG(
                    JSON_OBJECT('nombre', pi.nombre, 'qty', pi.qty)
                ) AS items
            FROM pedidos p
            LEFT JOIN mesas m          ON m.id = p.mesa_id
            JOIN pedido_items pi ON pi.pedido_id = p.id
            WHERE p.estado IN ('abierto', 'en_cocina', 'servido')
            GROUP BY p.id
            ORDER BY p.fecha ASC
        `);
        return rows;
    },

    async updateEstado(id, estado, conn = pool) {
        const [result] = await conn.query(
            'UPDATE pedidos SET estado = ? WHERE id = ?', [estado, id]
        );
        return result.affectedRows > 0;
    },

    async cerrarConPago({ id, turnoId, metodoPago }, conn = pool) {
        const [result] = await conn.query(
            `UPDATE pedidos SET estado='pagado', turno_id=?, metodo_pago=?, pagado_en=NOW()
             WHERE id=? AND estado='servido'`,
            [turnoId, metodoPago, id]
        );
        return result.affectedRows > 0;
    },
};

module.exports = PedidoRepository;
