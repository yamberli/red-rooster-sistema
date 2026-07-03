# Red Rooster v2.0 — Guía de arranque

## Estructura de carpetas

```
D:\RED ROOSTER\
├── API\          ← Backend Node.js
├── FRONTEND\     ← React.js
├── WEBSITE\      ← Sistema PHP anterior (legacy)
└── SETUP.md      ← Este archivo
```

---

## 1. Base de datos MySQL

```sql
-- Crear la base de datos
CREATE DATABASE red_rooster CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Luego ejecutar en orden:

```bash
mysql -u root -p red_rooster < D:\RED ROOSTER\API\database\schema.sql
mysql -u root -p red_rooster < D:\RED ROOSTER\API\database\seeds.sql
```

---

## 2. Configurar el Backend (API)

### 2a. Crear el archivo .env

```bash
cd D:\RED ROOSTER\API
copy .env.example .env
```

Editar `.env` con tus credenciales reales:

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=TU_PASSWORD_MYSQL
DB_NAME=red_rooster

JWT_ACCESS_SECRET=cambia_esto_por_una_cadena_larga_aleatoria_123!
JWT_REFRESH_SECRET=otro_secreto_diferente_456!
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

FRONTEND_URL=http://localhost:5173

BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
AUTH_RATE_LIMIT_MAX=10
NODE_ENV=development
PORT=3001
```

### 2b. Instalar dependencias y arrancar

```bash
cd D:\RED ROOSTER\API
npm install
npm run dev
```

El servidor queda en: `http://localhost:3001`

Health check: `http://localhost:3001/health`

---

## 3. Configurar el Frontend

### 3a. Copiar fuentes del proyecto anterior

```bash
xcopy "D:\RED ROOSTER\WEBSITE\assets\fonts" "D:\RED ROOSTER\FRONTEND\public\fonts" /E /I
```

### 3b. Instalar dependencias y arrancar

```bash
cd D:\RED ROOSTER\FRONTEND
npm install
npm run dev
```

La app queda en: `http://localhost:5173`

---

## 4. Credenciales de acceso (datos de prueba)

| Rol    | Cédula   | PIN  |
|--------|----------|------|
| Admin  | 00000001 | 1234 |
| Mesero | 10000001 | 5678 |

---

## 5. Estructura de rutas del frontend

| Ruta          | Módulo        | Acceso          |
|---------------|---------------|-----------------|
| `/`           | Dashboard     | Todos           |
| `/pos`        | Punto de venta | Mesero + Admin  |
| `/cocina`     | Pantalla cocina | Cocina + Admin |
| `/inventario` | Inventario    | Admin           |
| `/caja`       | Caja          | Cajero + Admin  |
| `/productos`  | Gestión menú  | Admin           |
| `/margenes`   | Análisis márgenes | Admin       |

---

## 6. Endpoints API principales

Base URL: `http://localhost:3001/api/v1`

```
POST   /auth/login           → Login con cédula + PIN
POST   /auth/refresh         → Renovar token
POST   /auth/logout          → Cerrar sesión

GET    /productos             → Lista de productos
GET    /productos/margenes    → Análisis de márgenes (admin)
POST   /productos             → Crear producto (admin)
PUT    /productos/:id         → Editar producto (admin)
PATCH  /productos/:id/toggle  → Activar/desactivar (admin)

GET    /mesas                 → Estado de todas las mesas
GET    /pedidos               → Historial de pedidos
POST   /pedidos               → Crear pedido (POS)
GET    /pedidos/cocina        → Vista cocina (activos)
PATCH  /pedidos/:id/estado    → Avanzar estado del pedido

GET    /inventario            → Lista de insumos + stock
POST   /inventario/insumos    → Crear insumo
POST   /inventario/movimientos → Entrada/salida/ajuste de stock

GET    /caja/turno            → Turno activo actual
POST   /caja/turno/abrir      → Abrir turno del día
POST   /caja/turno/cerrar     → Cerrar turno
POST   /caja/transacciones    → Registrar movimiento de caja
GET    /caja/historial        → Últimos 7 turnos

GET    /dashboard             → KPIs, ventas, mesas, alertas
```

---

## 7. Comandos útiles

```bash
# Ver logs del backend en tiempo real
npm run dev   # (desde D:\RED ROOSTER\API)

# Build de producción del frontend
npm run build  # (desde D:\RED ROOSTER\FRONTEND)

# Ver archivos del frontend compilados
npm run preview  # (desde D:\RED ROOSTER\FRONTEND)
```

---

## 8. Checklist antes de arrancar

- [ ] MySQL corriendo
- [ ] Base de datos `red_rooster` creada
- [ ] schema.sql ejecutado
- [ ] seeds.sql ejecutado
- [ ] `.env` configurado con credenciales reales
- [ ] `npm install` ejecutado en `API/`
- [ ] `npm install` ejecutado en `FRONTEND/`
- [ ] Fuentes copiadas a `FRONTEND/public/fonts/`
- [ ] Backend corriendo en puerto 3001
- [ ] Frontend corriendo en puerto 5173
