'use strict';

const CajaRepository = require('../../../infrastructure/database/repositories/CajaRepository');
const AppError       = require('../../../shared/AppError');
const HTTP           = require('../../../shared/httpStatus');

const CajaController = {

    async getTurnoActivo(req, res, next) {
        try {
            const turno = await CajaRepository.findTurnoActivo();
            return res.status(HTTP.OK).json({
                success:            true,
                tiene_turno_activo: !!turno,
                turno:              turno || null,
            });
        } catch (err) { next(err); }
    },

    async abrirTurno(req, res, next) {
        try {
            const existe = await CajaRepository.findTurnoActivo();
            if (existe) throw new AppError('Ya hay un turno abierto', 409, 'TURNO_YA_ABIERTO');

            const id    = await CajaRepository.abrirTurno({
                usuarioId: req.user.sub,
                baseCaja:  Number(req.body.baseCaja) || 0,
            });
            const turno = await CajaRepository.getTurnoConTransacciones(id);
            return res.status(HTTP.CREATED).json({ success: true, turno });
        } catch (err) { next(err); }
    },

    async cerrarTurno(req, res, next) {
        try {
            const turno = await CajaRepository.findTurnoActivo();
            if (!turno) throw new AppError('No hay turno abierto', 404, 'NO_TURNO_ACTIVO');

            await CajaRepository.cerrarTurno(turno.id);
            const turnoFinal = await CajaRepository.getTurnoConTransacciones(turno.id);
            return res.status(HTTP.OK).json({ success: true, turno: turnoFinal });
        } catch (err) { next(err); }
    },

    async registrarTransaccion(req, res, next) {
        try {
            const turno = await CajaRepository.findTurnoActivo();
            if (!turno) throw new AppError('No hay turno abierto', 409, 'NO_TURNO_ACTIVO');

            const id = await CajaRepository.createTransaccion({
                turnoId:    turno.id,
                pedidoId:   req.body.pedidoId   || null,
                concepto:   req.body.concepto,
                tipo:       req.body.tipo,
                monto:      Number(req.body.monto),
                metodoPago: req.body.metodoPago || null,
            });
            return res.status(HTTP.CREATED).json({ success: true, id });
        } catch (err) { next(err); }
    },

    async getHistorial(req, res, next) {
        try {
            const limit  = Math.min(Number(req.query.limit) || 7, 90);
            const turnos = await CajaRepository.getHistorial(limit);
            return res.status(HTTP.OK).json({ success: true, turnos });
        } catch (err) { next(err); }
    },

    async getTurnoDetalle(req, res, next) {
        try {
            const turno = await CajaRepository.getTurnoConTransacciones(Number(req.params.id));
            if (!turno) throw new AppError('Turno no encontrado', 404, 'TURNO_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true, turno });
        } catch (err) { next(err); }
    },
};

module.exports = CajaController;
