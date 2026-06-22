require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middlewares ──────────────────────────────────────────────
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(express.json());

// ── Rutas ────────────────────────────────────────────────────
app.use('/api/auth',       require('./routes/auth.routes'));
app.use('/api/productos',  require('./routes/productos.routes'));
app.use('/api/pedidos',    require('./routes/pedidos.routes'));
app.use('/api/inventario', require('./routes/inventario.routes'));
app.use('/api/ventas',     require('./routes/ventas.routes'));

// ── Ruta de salud (health check) ─────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Red Rooster API corriendo ✅', env: process.env.NODE_ENV });
});

// ── Iniciar servidor ─────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🍗 Red Rooster Backend corriendo en http://localhost:${PORT}`);
});
