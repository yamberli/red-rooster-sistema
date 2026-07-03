'use strict';

const router = require('express').Router();

router.use('/auth',          require('./http/routes/auth.routes'));
router.use('/productos',     require('./http/routes/productos.routes'));
router.use('/pedidos',       require('./http/routes/pedidos.routes'));
router.use('/mesas',         require('./http/routes/mesas.routes'));
router.use('/inventario',    require('./http/routes/inventario.routes'));
router.use('/caja',          require('./http/routes/caja.routes'));
router.use('/dashboard',     require('./http/routes/dashboard.routes'));
router.use('/proveedores',   require('./http/routes/proveedores.routes'));
router.use('/recetas',       require('./http/routes/recetas.routes'));
router.use('/preparaciones', require('./http/routes/preparaciones.routes'));
router.use('/empleados',     require('./http/routes/empleados.routes'));
router.use('/clientes',      require('./http/routes/clientes.routes'));
router.use('/gastos',        require('./http/routes/gastos.routes'));
router.use('/reservas',      require('./http/routes/reservas.routes'));

module.exports = router;
