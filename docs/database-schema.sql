-- ============================================================
-- BASE DE DATOS: red_rooster_db
-- Red Rooster Restaurant — Sistema Integral de Gestión
-- UNIMINUTO 2026-2
-- ============================================================

CREATE DATABASE IF NOT EXISTS red_rooster_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE red_rooster_db;

-- ── Usuarios del sistema ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS usuarios (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(100) NOT NULL,
  email       VARCHAR(100) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,
  rol         ENUM('admin', 'cajero', 'mesero') DEFAULT 'mesero',
  activo      BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── Categorías de productos ──────────────────────────────────
CREATE TABLE IF NOT EXISTS categorias (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL
);

-- ── Productos del menú ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS productos (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(150) NOT NULL,
  descripcion  TEXT,
  precio       DECIMAL(10,2) NOT NULL,
  categoria_id INT,
  disponible   BOOLEAN DEFAULT TRUE,
  imagen_url   VARCHAR(255),
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

-- ── Mesas ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS mesas (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  numero  INT NOT NULL UNIQUE,
  estado  ENUM('libre', 'ocupada', 'reservada') DEFAULT 'libre',
  zona    VARCHAR(50)
);

-- ── Pedidos ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pedidos (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  mesa_id     INT,
  usuario_id  INT,
  estado      ENUM('abierto', 'en_cocina', 'listo', 'pagado', 'cancelado') DEFAULT 'abierto',
  total       DECIMAL(10,2) DEFAULT 0,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (mesa_id)    REFERENCES mesas(id),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- ── Detalle de pedidos ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS pedido_items (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  pedido_id   INT NOT NULL,
  producto_id INT NOT NULL,
  cantidad    INT NOT NULL DEFAULT 1,
  precio_unit DECIMAL(10,2) NOT NULL,
  subtotal    DECIMAL(10,2) GENERATED ALWAYS AS (cantidad * precio_unit) STORED,
  nota        TEXT,
  FOREIGN KEY (pedido_id)   REFERENCES pedidos(id),
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- ── Inventario ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS insumos (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(150) NOT NULL,
  unidad      VARCHAR(30) NOT NULL,
  stock_actual DECIMAL(10,2) DEFAULT 0,
  stock_minimo DECIMAL(10,2) DEFAULT 0,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── Movimientos de inventario ────────────────────────────────
CREATE TABLE IF NOT EXISTS movimientos_inventario (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  insumo_id   INT NOT NULL,
  tipo        ENUM('entrada', 'salida') NOT NULL,
  cantidad    DECIMAL(10,2) NOT NULL,
  motivo      VARCHAR(255),
  usuario_id  INT,
  fecha       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (insumo_id)  REFERENCES insumos(id),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- ── Reservas web ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reservas (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  cliente     VARCHAR(150) NOT NULL,
  telefono    VARCHAR(20),
  fecha       DATE NOT NULL,
  hora        TIME NOT NULL,
  personas    INT NOT NULL DEFAULT 1,
  estado      ENUM('pendiente', 'confirmada', 'cancelada') DEFAULT 'pendiente',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── Datos iniciales ──────────────────────────────────────────
INSERT INTO categorias (nombre) VALUES ('Platos principales'), ('Acompañamientos'), ('Bebidas'), ('Postres'), ('Combos');
INSERT INTO mesas (numero, zona) VALUES (1,'Interior'),(2,'Interior'),(3,'Interior'),(4,'Terraza'),(5,'Terraza');
