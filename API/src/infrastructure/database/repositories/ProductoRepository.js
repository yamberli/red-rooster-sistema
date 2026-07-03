'use strict';

const pool = require('../../../config/database');

const ProductoRepository = {

    async findAll({ soloActivos = true, categoriaId = null, q = null } = {}) {
        const conditions = [];
        const params     = [];

        if (soloActivos)  { conditions.push('p.activo = 1'); }
        if (categoriaId)  { conditions.push('p.categoria_id = ?'); params.push(Number(categoriaId)); }
        if (q)            { conditions.push('p.nombre LIKE ?');    params.push(`%${q}%`); }

        const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

        const [rows] = await pool.query(`
            SELECT p.id, p.nombre, p.descripcion, p.precio, p.costo, p.es_promo, p.activo,
                   c.id AS categoria_id, c.nombre AS categoria_nombre
            FROM productos p
            JOIN categorias c ON c.id = p.categoria_id
            ${where}
            ORDER BY c.orden ASC, p.nombre ASC
        `, params);
        return rows;
    },

    async findById(id) {
        const [[row]] = await pool.query(
            `SELECT p.*, c.nombre AS categoria_nombre
             FROM productos p JOIN categorias c ON c.id = p.categoria_id
             WHERE p.id = ?`,
            [id]
        );
        return row || null;
    },

    async getMargenes() {
        const [rows] = await pool.query(`
            SELECT
                p.id, p.nombre, p.precio, p.costo, p.es_promo,
                c.nombre AS categoria,
                COALESCE(rc.costo_receta, p.costo)                     AS costo_total,
                p.precio - COALESCE(rc.costo_receta, p.costo)          AS margen_absoluto,
                ROUND((p.precio - COALESCE(rc.costo_receta, p.costo))
                      / NULLIF(p.precio, 0) * 100, 2)                  AS margen_porcentaje,
                ROUND(COALESCE(rc.costo_receta, p.costo)
                      / NULLIF(p.precio, 0) * 100, 2)                  AS food_cost_porcentaje
            FROM productos p
            JOIN categorias c ON c.id = p.categoria_id
            LEFT JOIN (
                SELECT r.producto_id, SUM(r.cantidad * i.costo_unidad) AS costo_receta
                FROM recetas r JOIN insumos i ON i.id = r.insumo_id
                GROUP BY r.producto_id
            ) rc ON rc.producto_id = p.id
            WHERE p.activo = 1
            ORDER BY margen_porcentaje DESC
        `);
        return rows;
    },

    async getCategorias() {
        const [rows] = await pool.query(
            'SELECT id, nombre, orden FROM categorias WHERE activa = 1 ORDER BY orden ASC'
        );
        return rows;
    },

    async create({ categoriaId, nombre, descripcion, precio, costo, esPromo }) {
        const [result] = await pool.query(
            'INSERT INTO productos (categoria_id, nombre, descripcion, precio, costo, es_promo) VALUES (?,?,?,?,?,?)',
            [categoriaId, nombre, descripcion || null, precio, costo || 0, esPromo ? 1 : 0]
        );
        return result.insertId;
    },

    async update(id, { categoriaId, nombre, descripcion, precio, costo, esPromo }) {
        const [result] = await pool.query(
            'UPDATE productos SET categoria_id=?, nombre=?, descripcion=?, precio=?, costo=?, es_promo=? WHERE id=?',
            [categoriaId, nombre, descripcion || null, precio, costo || 0, esPromo ? 1 : 0, id]
        );
        return result.affectedRows > 0;
    },

    async toggleActivo(id) {
        const [result] = await pool.query('UPDATE productos SET activo = NOT activo WHERE id = ?', [id]);
        return result.affectedRows > 0;
    },
};

module.exports = ProductoRepository;
