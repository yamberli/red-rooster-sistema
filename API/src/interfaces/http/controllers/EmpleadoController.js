'use strict';

const EmpleadoRepository = require('../../../infrastructure/database/repositories/EmpleadoRepository');
const AppError           = require('../../../shared/AppError');
const HTTP               = require('../../../shared/httpStatus');

const EmpleadoController = {

    async getAll(req, res, next) {
        try {
            const empleados = await EmpleadoRepository.findAll();
            return res.status(HTTP.OK).json({ success: true, total: empleados.length, empleados });
        } catch (err) { next(err); }
    },

    async getById(req, res, next) {
        try {
            const e = await EmpleadoRepository.findById(Number(req.params.id));
            if (!e) throw new AppError('Empleado no encontrado', 404, 'EMPLEADO_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true, empleado: e });
        } catch (err) { next(err); }
    },

    async create(req, res, next) {
        try {
            const id = await EmpleadoRepository.create({
                nombre:      req.body.nombre,
                cargo:       req.body.cargo,
                cedula:      req.body.cedula,
                salario:     req.body.salario,
                horaEntrada: req.body.horaEntrada,
                horaSalida:  req.body.horaSalida,
            });
            return res.status(HTTP.CREATED).json({ success: true, id });
        } catch (err) { next(err); }
    },

    async update(req, res, next) {
        try {
            const ok = await EmpleadoRepository.update(Number(req.params.id), {
                nombre:      req.body.nombre,
                cargo:       req.body.cargo,
                cedula:      req.body.cedula,
                salario:     req.body.salario,
                horaEntrada: req.body.horaEntrada,
                horaSalida:  req.body.horaSalida,
            });
            if (!ok) throw new AppError('Empleado no encontrado', 404, 'EMPLEADO_NOT_FOUND');
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },

    async toggle(req, res, next) {
        try {
            await EmpleadoRepository.toggleActivo(Number(req.params.id));
            return res.status(HTTP.OK).json({ success: true });
        } catch (err) { next(err); }
    },

    async registrarAsistencia(req, res, next) {
        try {
            const id = await EmpleadoRepository.registrarAsistencia({
                empleadoId: Number(req.params.id),
                tipo:       req.body.tipo,
            });
            return res.status(HTTP.CREATED).json({ success: true, id });
        } catch (err) { next(err); }
    },

    async getAsistencias(req, res, next) {
        try {
            const asistencias = await EmpleadoRepository.getAsistencias({
                empleadoId: req.query.empleadoId ? Number(req.query.empleadoId) : null,
                desde:      req.query.desde || null,
                hasta:      req.query.hasta || null,
            });
            return res.status(HTTP.OK).json({ success: true, total: asistencias.length, asistencias });
        } catch (err) { next(err); }
    },
};

module.exports = EmpleadoController;
