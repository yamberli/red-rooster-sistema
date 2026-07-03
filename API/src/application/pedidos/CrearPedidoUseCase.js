'use strict';

const pool                 = require('../../config/database');
const PedidoRepository     = require('../../infrastructure/database/repositories/PedidoRepository');
const InventarioRepository = require('../../infrastructure/database/repositories/InventarioRepository');
const MesaRepository       = require('../../infrastructure/database/repositories/MesaRepository');
const AppError             = require('../../shared/AppError');

async function crearPedidoUseCase({ tipo, mesaId, clienteId, usuarioId, canal, items }) {
    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        // 1. Verificar que los productos existen y están activos
        const productoIds = [...new Set(items.map(i => i.productoId))];

        const [productosDB] = await conn.query(
            'SELECT id, nombre, precio, costo FROM productos WHERE id IN (?) AND activo = 1',
            [productoIds]
        );

        if (productosDB.length !== productoIds.length) {
            throw new AppError('Uno o más productos no existen o están inactivos', 422, 'INVALID_PRODUCTS');
        }

        const productoMap = Object.fromEntries(productosDB.map(p => [p.id, p]));

        // 2. Calcular total server-side — el cliente nunca define los precios
        let total = 0;
        const lineas = items.map(item => {
            const prod = productoMap[item.productoId];
            total += prod.precio * item.qty;
            return {
                productoId: item.productoId,
                nombre:     prod.nombre,
                qty:        item.qty,
                precioUnit: prod.precio,
            };
        });

        // 3. Crear el pedido
        const pedidoId = await PedidoRepository.create({
            tipo, mesaId, clienteId, usuarioId, canal, total,
        }, conn);

        // 4. Insertar ítems
        await PedidoRepository.createItems(pedidoId, lineas, conn);

        // 5. Descontar inventario automáticamente por cada ítem
        for (const linea of lineas) {
            const receta = await InventarioRepository.getRecetaProducto(linea.productoId, conn);

            for (const ing of receta) {
                const cantDescontar = ing.cant_por_unidad * linea.qty;
                const stockNuevo    = ing.stock_actual - cantDescontar;

                await InventarioRepository.updateStock(ing.insumo_id, stockNuevo, conn);
                await InventarioRepository.createMovimiento({
                    insumoId:  ing.insumo_id,
                    tipo:      'venta',
                    cantidad:  -cantDescontar,
                    pedidoId,
                    costoUnit: ing.costo_unidad,
                    usuarioId,
                }, conn);
            }
        }

        // 6. Marcar mesa como ocupada
        if (tipo === 'mesa' && mesaId) {
            await MesaRepository.updateEstado(mesaId, 'ocupada', conn);
        }

        await conn.commit();

        return { pedidoId, total, estado: 'abierto' };

    } catch (err) {
        await conn.rollback();
        if (err.isOperational) throw err;
        throw new AppError('Error al crear el pedido', 500, 'PEDIDO_CREATE_ERROR');
    } finally {
        conn.release();
    }
}

module.exports = crearPedidoUseCase;
