# Red Rooster Restaurant — Contexto de sesión
> Última actualización: 2026-07-01  
> Abre este archivo en VS Code para retomar el trabajo exactamente donde lo dejamos.

---

## Estructura del proyecto

```
D:\RED ROOSTER\
├── API\          ← Backend Node.js/Express + MySQL        (puerto 3008)
├── FRONTEND\     ← Frontend React 18 + Vite               (puerto 5173)
├── WEBSITE\      ← Sistema PHP anterior (legacy/producción activa)
├── SETUP.md      ← Guía de instalación desde cero
├── CHANGELOG_2026-05-31.md  ← Cambios del sistema PHP (may-jun 2026)
└── CONTEXT.md    ← Este archivo — estado de la última sesión
```

---

## Cómo arrancar el sistema React (POS nuevo)

### Terminal 1 — API
```bash
cd "D:\RED ROOSTER\API"
node src/server.js
# NO usar src/app.js — el punto de entrada correcto es server.js
# Queda en: http://localhost:3008
```

### Terminal 2 — Frontend
```bash
cd "D:\RED ROOSTER\FRONTEND"
npx vite
# Queda en: http://localhost:5173
```

### Login POS
| Campo | Valor |
|-------|-------|
| Usuario | `admin` |
| Password | `admin123` |

---

## Base de datos

| Campo | Valor |
|-------|-------|
| Host | `localhost` |
| Puerto | `3306` |
| Base de datos | `red_rooster` |
| Usuario | `red_rooster_user` |
| Password | `red1234` |

El `.env` real está en `D:\RED ROOSTER\API\.env`

---

## Estado del sistema al 2026-07-01

### Build React
- `vite build` → **2724 módulos, 0 errores** (warning de chunk size es de recharts — ignorar)
- Todos los endpoints verificados y funcionando

### Visual overhaul completo (sesión 2026-07-01)
Todas las 17 pantallas recibieron rediseño completo:
- `lucide-react` icons en botones, encabezados y tablas
- Componente `Flash` con status dot (reemplaza msg inline)
- `fade-up` en el div raíz de cada página
- Status dots animados en todos los badges de estado
- Avatar de letra cuadrado en tablas de clientes/empleados/usuarios/proveedores
- Sidebar: iconos + avatar de usuario + glow de marca
- Dashboard: KPI cards con icon-box, gráfica mejorada
- Mesas: mesa-card con dot overlay, íconos por estado
- POS: botones 44×44px, plus/minus con colores distintos
- Cocina: timer grande color-coded, "DEMORADO" para >20min
- Pedidos: modal de pago 2×2 grid con iconos
- Caja: card-kpi con iconos, Flash component
- Inventario: StockBar mini + StockBadge con dots
- Márgenes: 4 card-kpi con icons, leyenda con status dots
- Recetas: panel izquierdo pill-buttons, ChefHat empty state
- Preparaciones: FlaskConical icon, 4 card-kpi en detalle
- Empleados: avatar con color por cargo (CARGO_COLOR map)
- Usuarios: ROL_CFG map, badge "YO" para usuario activo
- globals.css: dot-grid bg, todas las clases del sistema de diseño

### Mejoras de "fluidez" y dinamismo (sesión 2026-07-01 continuación)
Objetivo: hacer el sistema sentirse tan dinámico y táctil como el PHP de producción.
- **POS + Cocina fullscreen** — `LayoutFull` sin sidebar (220px más de pantalla)
- **Per-route page transitions** — `key={location.pathname}` en Layout.jsx activa `fade-in` en cada navegación
- **`.btn:active`** — `scale(0.95) + opacity 0.88` en TODOS los botones del sistema (1 línea CSS)
- **Sidebar `:active`** — `translateX(1px)` al presionar links de navegación
- **MesasPage** — botones CTA explícitos por estado: "ABRIR PEDIDO" (btn-primary) en libre, "CONTINUAR" (ghost rojo) en ocupada, "OCUPAR" (admin) en reservada
- **Dashboard ticker** — barra de estado en tiempo real: turno · pedidos en cocina · mesas ocupadas · pedidos del día
- **`btn-success`** — clase agregada (verde sólido). Ahora todos los botones ACTIVAR (Productos, Empleados, Usuarios, Proveedores) usan btn-success en vez de btn-ghost — contraste alto igual al PHP
- **`status-dot-grey`** — clase agregada para estados inactivos/cerrados
- **btn-danger** — ya usa `var(--red)` sólido con glow, no red-dark
- **Animaciones siempre activas** — removido el wrapper `@media prefers-reduced-motion`

### 17 pantallas completas
| Pantalla | Ruta |
|----------|------|
| Login | `/login` |
| Dashboard | `/` |
| Mesas | `/mesas` |
| POS (punto de venta) | `/pos` |
| Pedidos | `/pedidos` |
| Cocina | `/cocina` |
| Caja | `/caja` |
| Productos | `/productos` |
| Márgenes | `/margenes` |
| Inventario | `/inventario` |
| Clientes | `/clientes` |
| Empleados | `/empleados` |
| Reservas | `/reservas` |
| Gastos | `/gastos` |
| Proveedores | `/proveedores` |
| Recetas | `/recetas` |
| Usuarios | `/usuarios` |

---

## Campos críticos de la API — fuente de verdad

> Estos son los nombres exactos que usa la base de datos. Cualquier error aquí rompe la app silenciosamente.

### Auth
```
POST /auth/login
  body:   { usuario, password }        ← NO email, NO cedula
  respuesta: { token, user: { id, nombre, rol } }
  campo token: "token"                  ← NO "accessToken"
```

### Productos
```
precio      ← NO "precio_venta"
costo       ← NO "costo_directo"
```

### Pedidos
```
items[].qty     ← NO "cantidad"
estados válidos: abierto → en_cocina → servido → pagado → anulado
                 (cualquier estado puede pasar a "anulado")
```

### Mesas
```
estados ENUM: "libre" | "ocupada" | "reservada"
              NO existe "mantenimiento"
```

### Métodos de pago
```
ENUM DB: "efectivo" | "tarjeta" | "transferencia" | "plataforma"
UI muestra:
  NEQUI       → se guarda como "transferencia"
  BANCOLOMBIA → se guarda como "plataforma"
```

### Reservas
```
estados ENUM: "pendiente" | "confirmada" | "cumplida" | "cancelada"
              NO existe "completada"
```

### Recetas
```
GET  respuesta: { lineas: [{ insumo_id, cantidad }] }
POST body:      { lineas: [{ insumoId, cantidad }] }
     (GET usa snake_case, POST usa camelCase — así está en la BD)
```

### Inventario (movimientos)
```
body: { insumoId, tipo, cantidad, motivo }   ← NO "notas"
```

### Turno de caja
```
campos DB: apertura / cierre    ← NO "hora_apertura" / "hora_cierre"
```

### Empleados
```
campos: horaEntrada / horaSalida   ← NO tiene "telefono" ni "fecha_ingreso"
```

### Proveedores
```
campos: nombre, telefono, notas   ← NO "contacto" ni "email"
```

### Clientes
```
campos: nombre, telefono, direccion   ← NO "email"
```

---

## Endpoints principales

Base URL: `http://localhost:3008/api/v1`

```
# Auth
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout

# Productos
GET    /productos
GET    /productos/margenes        ← NO /margenes
POST   /productos
PUT    /productos/:id
PATCH  /productos/:id/toggle

# Mesas
GET    /mesas

# Pedidos
GET    /pedidos
POST   /pedidos
GET    /pedidos/cocina            ← { pedidos: [{ id, tipo, estado, items: [{ qty, nombre }] }] }
PATCH  /pedidos/:id/estado

# Inventario
GET    /inventario
POST   /inventario/insumos
POST   /inventario/movimientos

# Caja
GET    /caja/turno
POST   /caja/turno/abrir
POST   /caja/turno/cerrar
POST   /caja/transacciones
GET    /caja/historial

# Otros
GET    /dashboard
GET    /clientes
GET    /empleados
GET    /reservas
GET    /gastos
GET    /proveedores
GET    /recetas
GET    /usuarios
```

---

## Arquitectura del Frontend (React)

```
FRONTEND/src/
├── pages/          ← Una carpeta por pantalla (ej: pages/Mesas/, pages/POS/)
├── components/     ← Componentes reutilizables
├── store/          ← Zustand (estado global)
├── core/           ← Config base, constantes
├── infrastructure/ ← Llamadas a la API (axios / fetch)
├── application/    ← Lógica de negocio / hooks
├── presentation/   ← Layouts y wrappers visuales
└── router/         ← React Router v6
```

**Stack:**
- React 18 + Vite
- TanStack Query v5 (para fetch/caché de datos del servidor)
- Zustand (para estado del cliente: carrito, sesión, etc.)
- React Router v6

---

## Arquitectura del Backend (Node.js)

```
API/src/
├── server.js          ← Punto de entrada (usa ESTE, no app.js)
├── app.js             ← Setup de Express (importado por server.js)
├── interfaces/        ← Rutas y controladores HTTP
├── application/       ← Casos de uso / servicios
├── infrastructure/    ← Repositorios, conexión DB, MySQL
├── config/            ← Variables de entorno, configuración
└── shared/            ← Utilidades, middlewares, helpers
```

---

## Sistema PHP (WEBSITE — producción activa)

El sistema viejo sigue corriendo en producción en **redroosterestaurant.com** (Hostinger).

```
D:\RED ROOSTER\WEBSITE\
├── index.html       ← Sitio público
├── menu.html        ← Menú digital para clientes
├── admin.php        ← Panel admin  (login: redrooster)
├── mesero.php       ← App mesero   (PIN: 1234)
├── cocina.php       ← Pantalla cocina (PIN: 5678)
├── api.php          ← REST API interna
├── includes/config.php  ← Config sensible — NO en git
└── data/*.json          ← Todos los datos — NO en git
```

**Deploy:** GitHub Actions → FTP → Hostinger  
**Último deploy documentado:** 2026-06-01

---

## Comandos útiles

```bash
# Build de producción del frontend
cd "D:\RED ROOSTER\FRONTEND"
npm run build

# Preview del build (antes de subir)
npm run preview

# Ver si la API responde
curl http://localhost:3008/health
```

---

## Lo que falta / próximos pasos posibles

- [ ] Probar todas las pantallas en dispositivo real (tablet/celular del restaurante)
- [ ] Revisar permisos por rol en rutas del frontend (admin vs mesero vs cajero)
- [ ] Definir si el sistema React reemplaza el PHP en producción (deploy a Hostinger o VPS)
- [ ] Configurar variables de entorno de producción para la API Node.js
- [ ] Plan de migración de datos (del JSON legacy a la BD MySQL)
- [ ] Posible: lazy loading de páginas para reducir el bundle (recharts pesa ~815KB)
