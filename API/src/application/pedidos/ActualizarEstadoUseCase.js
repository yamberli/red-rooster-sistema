'use strict';

const pool             = require('../../config/database');
const PedidoRepository = require('../../infrastructure/database/repositories/PedidoRepository');
const MesaRepository   = require('../../infrastructure/database/repositories/MesaRepository');
const CajaRepository   = require('../../infrastructure/database/repositories/CajaRepository');
const AppError         = require('../../shared/AppError');

// Máquina de estados
const TRANSICIONES = {
    abierto:   ['en_cocina', 'anulado'],
    en_cocina: ['servido',   'anulado'],
    servido:   ['pagado',    'anulado'],
    pagado:    [],
    anulado:   [],
};

async function actualizarEstadoUseCase({ pedidoId, nuevoEstado, metodoPago, usuarioId }) {
    const pedido = await PedidoRepository.findById(pedidoId);
    if (!pedido) throw new AppError('Pedido no encontrado', 404, 'PEDIDO_NOT_FOUND');

    const permitidos = TRANSICIONES[pedido.estado] || [];
    if (!permitidos.includes(nuevoEstado)) {
        throw new AppError(
            `No se puede pasar de '${pedido.estado}' a '${nuevoEstado}'`,
            422, 'INVALID_STATE_TRANSITION'
        );
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        if (nuevoEstado === 'pagado') {
            if (!metodoPago) throw new AppError('Se requiere método de pago', 422, 'METODO_PAGO_REQUIRED');

            const turno = await CajaRepository.findTurnoActivo();
            if (!turno) throw new AppError('No hay turno de caja abierto', 409, 'NO_TURNO_ACTIVO');

            const pagado = await PedidoRepository.cerrarConPago(
                { id: pedidoId, turnoId: turno.id, metodoPago }, conn
            );
            if (!pagado) throw new AppError('El pedido no está listo para pagar', 422, 'CANNOT_PAY');

            await CajaRepository.createTransaccion({
                turnoId:    turno.id,
                pedidoId,
                concepto:   `Pedido #${pedidoId}`,
                tipo:       'ingreso',
                monto:      pedido.total,
                metodoPago,
            }, conn);

            if (pedido.mesa_id) {
                await MesaRepository.updateEstado(pedido.mesa_id, 'libre', conn);
            }

        } else {
            await PedidoRepository.updateEstado(pedidoId, nuevoEstado, conn);

            if (nuevoEstado === 'anulado' && pedido.mesa_id) {
                await MesaRepository.updateEstado(pedido.mesa_id, 'libre', conn);
            }
        }

        await conn.commit();
        return { pedidoId, estadoAnterior: pedido.estado, estadoNuevo: nuevoEstado };

    } catch (err) {
        await conn.rollback();
        if (err.isOperational) throw err;
        throw new AppError('Error al actualizar estado', 500, 'STATE_UPDATE_ERROR');
    } finally {
        conn.release();
    }
}

module.exports = actualizarEstadoUseCase;
