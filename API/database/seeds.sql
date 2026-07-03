-- ============================================================
-- RED ROOSTER RESTAURANT — Datos iniciales (seeds v2)
-- Ejecutar DESPUÉS de schema.sql
-- ============================================================

USE red_rooster;

-- ─── CATEGORÍAS ───────────────────────────────────────────────────────────────
INSERT INTO categorias (nombre, orden) VALUES
('Pollo',           1),
('Carta',           2),
('Hamburguesas',    3),
('Bebidas',         4),
('Promos & Combos', 5);

-- ─── MESAS ────────────────────────────────────────────────────────────────────
INSERT INTO mesas (numero, capacidad, zona) VALUES
(1, 4, 'salon'), (2, 4, 'salon'), (3, 4, 'salon'),
(4, 6, 'salon'), (5, 6, 'salon'), (6, 2, 'barra'),
(7, 2, 'barra'), (8, 4, 'terraza'), (9, 4, 'terraza');

-- ─── USUARIOS ─────────────────────────────────────────────────────────────────
-- Contraseña: admin123  →  bcrypt 12 rounds
-- Para regenerar: node -e "require('bcryptjs').hash('admin123',12).then(console.log)"
INSERT INTO usuarios (usuario, nombre, password_hash, rol) VALUES
('admin',  'Administrador', '$2a$12$gaI0cGqJ6WgYPwp8CIjWwONNXQP4lSaN4VUkWw8cg.SB4XXAPuuz.', 'admin'),
('cajero', 'Cajero Demo',   '$2a$12$gaI0cGqJ6WgYPwp8CIjWwONNXQP4lSaN4VUkWw8cg.SB4XXAPuuz.', 'cajero'),
('cocina', 'Cocina Demo',   '$2a$12$gaI0cGqJ6WgYPwp8CIjWwONNXQP4lSaN4VUkWw8cg.SB4XXAPuuz.', 'cocina');

-- ─── PROVEEDORES ──────────────────────────────────────────────────────────────
INSERT INTO proveedores (nombre, telefono, notas) VALUES
('Pollo Andino',    '3001234567', 'Entrega martes y viernes'),
('Frigorífico SAS', '3109876543', 'Carne molida y filetes'),
('Mercado Suba',    NULL,         'Verduras y frutas diario'),
('Arepas Santa Fe', '3201112233', 'Arepa de chócolo x100'),
('Alpina',          '018000111',  'Lácteos y quesos'),
('Pan Artesano',    '3005556677', 'Pan hamburguesa x50'),
('Postobón',        '018000222',  'Gaseosas y agua');

-- ─── INSUMOS ──────────────────────────────────────────────────────────────────
INSERT INTO insumos (proveedor_id, nombre, unidad, costo_unidad, stock_actual, stock_minimo, stock_critico) VALUES
(1, 'Pollo entero',     'kg',  12000, 25.000, 10.000,  5.000),
(1, 'Aceite de cocina', 'l',    7500,  8.000,  3.000,  1.000),
(3, 'Papa criolla',     'kg',   2800, 15.000,  5.000,  2.000),
(3, 'Plátano maduro',   'kg',   2200,  8.000,  3.000,  1.000),
(4, 'Arepa',            'und',   400, 120,     40,     20),
(2, 'Carne molida',     'kg',  18000,  6.000,  3.000,  1.000),
(6, 'Pan hamburguesa',  'und',   600,  80,     30,     10),
(5, 'Queso lámina',     'und',   350, 150,     50,     20),
(3, 'Lechuga',          'kg',   3000,  2.000,  1.000,  0.500),
(3, 'Tomate',           'kg',   3500,  3.000,  1.000,  0.500),
(7, 'Gaseosa lata',     'und',  1200,  48,     24,     12),
(1, 'Salsa BBQ',        'ml',     12, 2000,   500,    200);

-- ─── PRODUCTOS ────────────────────────────────────────────────────────────────
INSERT INTO productos (categoria_id, nombre, descripcion, precio, costo, es_promo) VALUES
-- Pollo (categoria_id = 1)
(1, '1 Pollo',        'Con papa, plátano y arepas',               39900, 16000, FALSE),
(1, '1/2 Pollo',      'Con papa, plátano y arepas',               24900, 10000, FALSE),
(1, '1/4 Pollo',      'Con papa, plátano y arepas',               14900,  6000, FALSE),
(1, 'Pechuga Entera', 'Con papa, plátano y arepas',               26900, 11000, FALSE),
(1, 'Pechuga 1/2',    'Con papa, plátano y arepas',               16900,  7000, FALSE),
-- Carta (categoria_id = 2)
(2, 'Alitas x5',      '5 alitas BBQ con salsa y papa',            16900,  7000, FALSE),
(2, 'Alitas x10',     '10 alitas BBQ con salsa y papa',           29900, 12000, FALSE),
(2, 'Alitas x20',     '20 alitas BBQ con salsa y papa',           45000, 20000, FALSE),
-- Hamburguesas (categoria_id = 3)
(3, 'Hamburguesa Sencilla', 'Res, queso, lechuga, tomate',        18900,  7500, FALSE),
(3, 'Hamburguesa Doble',    'Doble carne, doble queso',           24900, 10500, FALSE),
(3, 'Hamburguesa Pollo',    'Pechuga apanada, salsa especial',    19900,  8000, FALSE),
-- Bebidas (categoria_id = 4)
(4, 'Gaseosa 400ml',  'Coca-Cola, Sprite, Postobón',               4000,  1500, FALSE),
(4, 'Agua 600ml',     'Agua cristal',                              3000,  1000, FALSE),
(4, 'Jugo Natural',   'Lulo, maracuyá, mora',                      6000,  2000, FALSE),
-- Promos (categoria_id = 5)
(5, 'Combo Pollo al Horno',     '1 Pollo + 2 Gaseosas',          49900, 19000, TRUE),
(5, 'Promo 2 Hamburguesas',     '2 Hamburguesas dobles + 2 Gaseosas', 40000, 23000, TRUE),
(5, 'Promo 20 Alitas',          '20 Alitas + 2 Gaseosas',        45000, 22500, TRUE);

-- ─── RECETAS ──────────────────────────────────────────────────────────────────
-- 1 Pollo (producto id=1)
INSERT INTO recetas (producto_id, insumo_id, cantidad) VALUES
(1, 1, 1.200),
(1, 2, 0.050),
(1, 3, 0.300),
(1, 4, 0.200),
(1, 5, 2.000);

-- Hamburguesa Doble (producto id=10)
INSERT INTO recetas (producto_id, insumo_id, cantidad) VALUES
(10, 6, 0.200),
(10, 7, 1.000),
(10, 8, 2.000),
(10, 9, 0.050),
(10, 10, 0.060);
