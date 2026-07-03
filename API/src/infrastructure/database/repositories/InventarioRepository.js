'use strict';

const pool = require('../../../config/database');

const InventarioRepository = {

    async findAll({ soloAlertas = false } = {}) {
        const conditions = ['i.activo = 1'];
        if (soloAlertas) conditions.push('i.stock_actual <= i.stock_minimo');

        const [rows] = await pool.query(`
            SELECT i.*,
                   p.nombre AS proveedor_nombre,
                   CASE
                       WHEN i.stock_actual <= 0              THEN 'agotado'
                       WHEN i.stock_actual <= i.stock_critico THEN 'critico'
                       WHEN i.stock_actual <= i.stock_minimo  THEN 'bajo'
                       ELSE 'ok'
                   END AS estado_stock
            FROM insumos i
            LEFT JOIN proveedores p ON p.id = i.proveedor_id
            WHERE ${conditions.join(' AND ')}
            ORDER BY i.nombre ASC
        `);
        return rows;
    },

    async findById(id, conn = pool) {
        const [[row]] = await conn.query(
            `SELECT *,
                CASE
                    WHEN stock_actual <= 0             THEN 'agotado'
                    WHEN stock_actual <= stock_critico THEN 'critico'
                    WHEN stock_actual <= stock_minimo  THEN 'bajo'
                    ELSE 'ok'
                END AS estado_stock
             FROM insumos WHERE id = ?`,
            [id]
        );
        return row || null;
    },

    async create({ nombre, unidad, costoUnidad, proveedorId, stockMinimo, stockCritico, esPreparacion }) {
        const [result] = await pool.query(
            `INSERT INTO insumos (nombre, unidad, costo_unidad, proveedor_id, stock_minimo, stock_critico, es_preparacion)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [nombre, unidad, costoUnidad || 0, proveedorId || null,
             stockMinimo || 0, stockCritico || 0, esPreparacion ? 1 : 0]
        );
        return result.insertId;
    },

    async update(id, { nombre, unidad, costoUnidad, proveedorId, stockMinimo, stockCritico }) {
        const [result] = await pool.query(
            `UPDATE insumos SET nombre=?, unidad=?, costo_unidad=?, proveedor_id=?,
             stock_minimo=?, stock_critico=? WHERE id=?`,
            [nombre, unidad, costoUnidad || 0, proveedorId || null, stockMinimo || 0, stockCritico || 0, id]
        );
        return result.affectedRows > 0;
    },

    async getRecetaProducto(productoId, conn = pool) {
        const [rows] = await conn.query(
            `SELECT r.insumo_id, r.cantidad AS cant_por_unidad,
                    i.nombre, i.stock_actual, i.stock_minimo, i.stock_critico, i.costo_unidad
             FROM recetas r
             JOIN insumos i ON i.id = r.insumo_id
             WHERE r.producto_id = ?`,
            [productoId]
        );
        return rows;
    },

    async updateStock(id, nuevoStock, conn = pool) {
        await conn.query(
            'UPDATE insumos SET stock_actual = ? WHERE id = ?',
            [Math.max(0, nuevoStock), id]
        );
    },

    async createMovimiento({ insumoId, tipo, cantidad, motivo, pedidoId, preparacionId, costoUnit, usuarioId }, conn = pool) {
        await conn.query(
            `INSERT INTO movimientos_inventario
                (insumo_id, pedido_id, preparacion_id, tipo, motivo, cantidad, costo_unit, fecha, usuario_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), ?)`,
            [insumoId, pedidoId || null, preparacionId || null,
             tipo, motivo || null, cantidad, costoUnit || 0, usuarioId || null]
        );
    },

    async registrarMovimientoManual({ insumoId, tipo, cantidad, motivo, usuarioId }) {
        const insumo = await this.findById(insumoId);
        if (!insumo) return null;

        const stockAnterior = parseFloat(insumo.stock_actual);
        let stockNuevo;
        let cantMovimiento;

        if (tipo === 'compra') {
            stockNuevo    = stockAnterior + cantidad;
            cantMovimiento = +cantidad;
        } else if (tipo === 'ajuste') {
            stockNuevo    = cantidad;
            cantMovimiento = cantidad - stockAnterior;
        } else {
            // venta, merma
            stockNuevo    = stockAnterior - cantidad;
            cantMovimiento = -cantidad;
        }

        await this.updateStock(insumoId, stockNuevo);
        await this.createMovimiento({
            insumoId, tipo,
            cantidad:  cantMovimiento,
            motivo,
            costoUnit: insumo.costo_unidad,
            usuarioId,
        });

        return { stockAnterior, stockNuevo: Math.max(0, stockNuevo) };
    },

    async getMovimientos(insumoId, limit = 30) {
        const [rows] = await pool.query(
            `SELECT m.*, u.nombre AS usuario_nombre
             FROM movimientos_inventario m
             LEFT JOIN usuarios u ON u.id = m.usuario_id
             WHERE m.insumo_id = ?
             ORDER BY m.fecha DESC LIMIT ?`,
            [insumoId, limit]
        );
        return rows;
    },
};

module.exports = InventarioRepository;
