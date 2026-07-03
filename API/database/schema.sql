-- ============================================================
--  SISTEMA INTEGRAL DE GESTIÓN — RED ROOSTER RESTAURANT
--  Esquema MySQL 8.0 / InnoDB / utf8mb4
--  Núcleo: POS + Inventario con descuento automático por receta
-- ============================================================

CREATE DATABASE IF NOT EXISTS red_rooster
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE red_rooster;

SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------
--  CATÁLOGOS BASE
-- ------------------------------------------------------------

CREATE TABLE categorias (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  nombre    VARCHAR(60) NOT NULL UNIQUE,
  orden     INT DEFAULT 0,            -- orden de aparición en el menú web
  activa    BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB;

CREATE TABLE proveedores (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  nombre    VARCHAR(120) NOT NULL,
  telefono  VARCHAR(30),
  notas     VARCHAR(255),
  activo    BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
--  PRODUCTOS (incluye promos como productos normales)
-- ------------------------------------------------------------

CREATE TABLE productos (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  categoria_id  INT,
  nombre        VARCHAR(120) NOT NULL,
  descripcion   VARCHAR(255),
  precio        DECIMAL(10,2) NOT NULL DEFAULT 0,
  costo         DECIMAL(10,2) NOT NULL DEFAULT 0,   -- cache, recalculado desde recetas
  es_promo      BOOLEAN DEFAULT FALSE,
  activo        BOOLEAN DEFAULT TRUE,
  CONSTRAINT fk_prod_cat FOREIGN KEY (categoria_id)
    REFERENCES categorias(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
--  INSUMOS  (stock_actual = cache; verdad real en movimientos)
-- ------------------------------------------------------------

CREATE TABLE insumos (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  proveedor_id    INT,
  nombre          VARCHAR(120) NOT NULL,
  unidad          VARCHAR(30) NOT NULL,         -- pollo, pieza, loncha, porción, und...
  costo_unidad    DECIMAL(10,2) NOT NULL DEFAULT 0,
  stock_actual    DECIMAL(10,3) NOT NULL DEFAULT 0,  -- CACHE: solo lo mueve el backend
  stock_minimo    DECIMAL(10,3) NOT NULL DEFAULT 0,  -- dispara alerta
  stock_critico   DECIMAL(10,3) NOT NULL DEFAULT 0,  -- alerta urgente
  es_preparacion  BOOLEAN DEFAULT FALSE,        -- TRUE = se produce, no se compra
  activo          BOOLEAN DEFAULT TRUE,
  CONSTRAINT fk_ins_prov FOREIGN KEY (proveedor_id)
    REFERENCES proveedores(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
--  RECETAS (BOM)  — el puente producto → insumo
--  Aquí viven también las líneas de combo (papa + gaseosa)
-- ------------------------------------------------------------

CREATE TABLE recetas (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  producto_id  INT NOT NULL,
  insumo_id    INT NOT NULL,
  cantidad     DECIMAL(10,3) NOT NULL,   -- soporta fracciones: ¼ pollo = 0.25
  CONSTRAINT fk_rec_prod FOREIGN KEY (producto_id)
    REFERENCES productos(id) ON DELETE CASCADE,
  CONSTRAINT fk_rec_ins FOREIGN KEY (insumo_id)
    REFERENCES insumos(id) ON DELETE RESTRICT,
  UNIQUE KEY uq_receta (producto_id, insumo_id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
--  PREPARACIONES  — lotes que producen unidades de un insumo
--  (carne artesanal, salsa BBQ, desmechado)
-- ------------------------------------------------------------

CREATE TABLE preparaciones (
  id                 INT AUTO_INCREMENT PRIMARY KEY,
  insumo_produce_id  INT NOT NULL,           -- qué insumo entra al stock
  nombre             VARCHAR(120) NOT NULL,
  costo_lote         DECIMAL(10,2) NOT NULL DEFAULT 0,
  rinde_unidades     DECIMAL(10,3) NOT NULL, -- ej. 40 hamburguesas por lote
  CONSTRAINT fk_prep_ins FOREIGN KEY (insumo_produce_id)
    REFERENCES insumos(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE prep_insumos (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  preparacion_id  INT NOT NULL,
  insumo_id       INT NOT NULL,    -- materia prima consumida por el lote
  cantidad        DECIMAL(10,3) NOT NULL,
  CONSTRAINT fk_pi_prep FOREIGN KEY (preparacion_id)
    REFERENCES preparaciones(id) ON DELETE CASCADE,
  CONSTRAINT fk_pi_ins FOREIGN KEY (insumo_id)
    REFERENCES insumos(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ------------------------------------------------------------
--  CLIENTES / USUARIOS / MESAS
-- ------------------------------------------------------------

CREATE TABLE clientes (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(120) NOT NULL,
  telefono      VARCHAR(30),
  direccion     VARCHAR(255),
  primer_pedido DATE,
  ultimo_pedido DATE,
  etiqueta      VARCHAR(40)
) ENGINE=InnoDB;

CREATE TABLE usuarios (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  usuario        VARCHAR(40) NOT NULL UNIQUE,
  nombre         VARCHAR(120) NOT NULL,
  password_hash  VARCHAR(255) NOT NULL,
  rol            ENUM('admin','cajero','mesero','cocina') NOT NULL DEFAULT 'cajero',
  activo         BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB;

CREATE TABLE mesas (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  numero      INT NOT NULL,
  capacidad   INT DEFAULT 4,
  zona        VARCHAR(40),
  estado      ENUM('libre','ocupada','reservada') DEFAULT 'libre',
  activa      BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
--  TURNOS DE CAJA / TRANSACCIONES
-- ------------------------------------------------------------

CREATE TABLE turnos_caja (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id  INT,
  fecha       DATE NOT NULL,
  apertura    DATETIME NOT NULL,
  cierre      DATETIME,
  base_caja   DECIMAL(10,2) DEFAULT 0,
  estado      ENUM('abierto','cerrado') DEFAULT 'abierto',
  CONSTRAINT fk_turno_user FOREIGN KEY (usuario_id)
    REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
--  PEDIDOS / ITEMS
-- ------------------------------------------------------------

CREATE TABLE pedidos (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  mesa_id      INT,
  cliente_id   INT,
  usuario_id   INT,
  turno_id     INT,
  tipo         ENUM('mesa','llevar','domicilio') DEFAULT 'mesa',
  canal        ENUM('local','rappi','didi','web') DEFAULT 'local',
  total        DECIMAL(10,2) DEFAULT 0,
  estado       ENUM('abierto','en_cocina','servido','pagado','anulado') DEFAULT 'abierto',
  metodo_pago  ENUM('efectivo','tarjeta','transferencia','plataforma'),
  fecha        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  pagado_en    DATETIME,
  CONSTRAINT fk_ped_mesa FOREIGN KEY (mesa_id) REFERENCES mesas(id) ON DELETE SET NULL,
  CONSTRAINT fk_ped_cli FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE SET NULL,
  CONSTRAINT fk_ped_user FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
  CONSTRAINT fk_ped_turno FOREIGN KEY (turno_id) REFERENCES turnos_caja(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE pedido_items (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  pedido_id     INT NOT NULL,
  producto_id   INT NOT NULL,
  nombre        VARCHAR(120) NOT NULL,    -- snapshot del nombre al vender
  qty           INT NOT NULL DEFAULT 1,
  precio_unit   DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_pit_ped FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
  CONSTRAINT fk_pit_prod FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE transacciones (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  turno_id     INT,
  pedido_id    INT,
  fecha        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  concepto     VARCHAR(120),
  tipo         ENUM('ingreso','egreso') NOT NULL,
  monto        DECIMAL(10,2) NOT NULL,
  metodo_pago  ENUM('efectivo','tarjeta','transferencia','plataforma'),
  CONSTRAINT fk_tx_turno FOREIGN KEY (turno_id) REFERENCES turnos_caja(id) ON DELETE SET NULL,
  CONSTRAINT fk_tx_ped FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
--  MOVIMIENTOS DE INVENTARIO  (KARDEX — fuente de verdad)
-- ------------------------------------------------------------

CREATE TABLE movimientos_inventario (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  insumo_id       INT NOT NULL,
  pedido_id       INT,            -- lleno si tipo=venta
  preparacion_id  INT,            -- lleno si tipo=produccion
  tipo            ENUM('venta','compra','produccion','merma','ajuste') NOT NULL,
  motivo          ENUM('caducidad','error_cocina','daño','robo','conteo','otro'),
  cantidad        DECIMAL(10,3) NOT NULL,   -- + entra, - sale
  costo_unit      DECIMAL(10,2) DEFAULT 0,
  fecha           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  usuario_id      INT,
  CONSTRAINT fk_mov_ins FOREIGN KEY (insumo_id) REFERENCES insumos(id) ON DELETE RESTRICT,
  CONSTRAINT fk_mov_ped FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE SET NULL,
  CONSTRAINT fk_mov_prep FOREIGN KEY (preparacion_id) REFERENCES preparaciones(id) ON DELETE SET NULL,
  CONSTRAINT fk_mov_user FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
--  RESERVAS  (origen web vs local — objetivo 3)
-- ------------------------------------------------------------

CREATE TABLE reservas (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  cliente_nombre VARCHAR(120) NOT NULL,
  telefono       VARCHAR(30),
  mesa_id        INT,
  fecha          DATE NOT NULL,
  hora           TIME NOT NULL,
  personas       INT DEFAULT 2,
  origen         ENUM('web','local','telefono') DEFAULT 'local',
  estado         ENUM('pendiente','confirmada','cumplida','cancelada') DEFAULT 'pendiente',
  CONSTRAINT fk_res_mesa FOREIGN KEY (mesa_id) REFERENCES mesas(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
--  RRHH  (empleados / asistencias) + GASTOS
-- ------------------------------------------------------------

CREATE TABLE empleados (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(120) NOT NULL,
  cargo        VARCHAR(60),
  cedula       VARCHAR(30),
  salario      DECIMAL(10,2),
  hora_entrada TIME,
  hora_salida  TIME,
  activo       BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB;

CREATE TABLE asistencias (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  empleado_id  INT NOT NULL,
  fecha        DATE NOT NULL,
  hora         TIME,
  tipo         ENUM('entrada','salida') NOT NULL,
  CONSTRAINT fk_asis_emp FOREIGN KEY (empleado_id) REFERENCES empleados(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE gastos (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  fecha      DATE NOT NULL,
  concepto   VARCHAR(120) NOT NULL,
  categoria  VARCHAR(60),
  monto      DECIMAL(10,2) NOT NULL
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1;

-- ------------------------------------------------------------
--  ÍNDICES de apoyo (consultas frecuentes)
-- ------------------------------------------------------------
CREATE INDEX idx_mov_insumo_fecha ON movimientos_inventario(insumo_id, fecha);
CREATE INDEX idx_mov_tipo         ON movimientos_inventario(tipo);
CREATE INDEX idx_ped_fecha        ON pedidos(fecha);
CREATE INDEX idx_ped_estado       ON pedidos(estado);
CREATE INDEX idx_pit_pedido       ON pedido_items(pedido_id);
CREATE INDEX idx_rec_producto     ON recetas(producto_id);
CREATE INDEX idx_prod_categoria   ON productos(categoria_id);
CREATE INDEX idx_insumo_bajo      ON insumos(stock_actual, stock_minimo);
