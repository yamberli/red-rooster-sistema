'use strict';

const DashboardRepo = require('../../../infrastructure/database/repositories/DashboardRepository');
const PedidoRepo    = require('../../../infrastructure/database/repositories/PedidoRepository');
const CajaRepo      = require('../../../infrastructure/database/repositories/CajaRepository');
const HTTP          = require('../../../shared/httpStatus');

const DashboardController = {

    async getSummary(req, res, next) {
        try {
            const fecha = req.query.fecha ||
                new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString().split('T')[0];

            const [kpis, margen, topProductos, ventasPorHora, estadoMesas, metodosPago, semanal, pedidosEnCocina, turnoActivo] =
                await Promise.all([
                    DashboardRepo.getKpisHoy(fecha),
                    DashboardRepo.getMargenHoy(fecha),
                    DashboardRepo.getTopProductos(fecha, 5),
                    DashboardRepo.getVentasPorHora(fecha),
                    DashboardRepo.getEstadoMesas(),
                    DashboardRepo.getMetodosPago(fecha),
                    DashboardRepo.getResumenSemanal(),
                    PedidoRepo.findForKitchen(),
                    CajaRepo.findTurnoActivo(),
                ]);

            return res.status(HTTP.OK).json({
                success:          true,
                fecha,
                kpis,
                margen,
                turno:            turnoActivo || null,
                mesas:            estadoMesas,
                pedidos_en_cocina: pedidosEnCocina,
                top_productos:    topProductos,
                ventas_por_hora:  ventasPorHora,
                metodos_pago:     metodosPago,
                resumen_semanal:  semanal,
            });
        } catch (err) { next(err); }
    },

    async getResumenSemanal(req, res, next) {
        try {
            const semanal = await DashboardRepo.getResumenSemanal();
            return res.status(HTTP.OK).json({ success: true, semanal });
        } catch (err) { next(err); }
    },
};

module.exports = DashboardController;
