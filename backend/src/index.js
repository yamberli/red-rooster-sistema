require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middlewares ──────────────────────────────────────────────
app.use(cors()); // Permitir peticiones desde cualquier puerto (Vite usa 5173)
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

// ── Ruta para probar la base de datos ────────────────────────
const pool = require('./config/database');
app.get('/api/test-db', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM categorias');
    res.json({ status: 'Exito', mensaje: 'Backend conectado a MySQL correctamente', datos: rows });
  } catch (error) {
    res.status(500).json({ status: 'Error', mensaje: error.message });
  }
});

// ── Iniciar servidor ─────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🍗 Red Rooster Backend corriendo en http://localhost:${PORT}`);
});
