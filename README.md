# 🍗 Red Rooster — Sistema Integral de Gestión

Sistema de gestión para restaurante que integra **Punto de Venta (POS)**, **Control de Inventario** y **Plataforma Web Institucional**.

> Proyecto de Práctica Profesional en Emprendimiento — UNIMINUTO 2026-2

---

## 👥 Equipo

| Código | Nombre | Rol |
|--------|--------|-----|
| 429422 | Cristian Avila Rivera | Líder técnico / Dueño del restaurante |
| 946433 | Betty del Rocío Cedeño Castro | Administración de Empresas |
| 997620 | Andrés Felipe Bohorquez Bernal | Desarrollador |

**Docentes:** Angela Marcela Moreno · Julio Eduardo Valenzuela

---

## 🗂️ Estructura del repositorio

```
red-rooster-sistema/
├── frontend/       # Aplicación React (POS + Inventario + Web)
├── backend/        # API REST con Node.js + Express + MySQL
├── docs/           # Documentación, wireframes, diagramas
├── .env.example    # Variables de entorno de ejemplo (raíz)
└── README.md       # Este archivo
```

---

## 🚀 Cómo levantar el proyecto

### Requisitos previos
- [Node.js](https://nodejs.org/) v18 o superior
- [MySQL](https://www.mysql.com/) v8 o superior
- [Git](https://git-scm.com/)

---

### 1️⃣ Clonar el repositorio

```bash
git clone https://github.com/yamberli/red-rooster-sistema.git
cd red-rooster-sistema
```

---

### 2️⃣ Configurar variables de entorno

```bash
# En la carpeta backend/
cp backend/.env.example backend/.env
# Edita backend/.env con tus credenciales de MySQL

# En la carpeta frontend/
cp frontend/.env.example frontend/.env
```

---

### 3️⃣ Levantar el Backend (Node.js + MySQL)

```bash
cd backend
npm install
npm run dev
```

El servidor arranca en: `http://localhost:3001`

---

### 4️⃣ Levantar el Frontend (React)

```bash
cd frontend
npm install
npm start
```

La app abre en: `http://localhost:3000`

---

## 🌿 Ramas del repositorio

| Rama | Propósito |
|------|-----------|
| `main` | Código estable y probado ✅ |
| `feature/pos` | Módulo de Punto de Venta |
| `feature/inventario` | Módulo de Inventario |
| `feature/web` | Plataforma web institucional |
| `feature/dashboard` | Panel de control y métricas |

> **Regla:** Nadie hace push directo a `main`. Todo cambio entra por Pull Request aprobado por Cristian (líder técnico).

---

## 🛠️ Tecnologías

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18, React Router, Axios |
| Backend | Node.js, Express.js |
| Base de datos | MySQL 8 |
| Estilos | CSS Modules / Vanilla CSS |
| Despliegue | Railway (backend + BD) |
| Control de versiones | Git + GitHub |

---

## 📦 Módulos del sistema

### 🖥️ Módulo 1 — POS (Punto de Venta)
- Toma de pedidos por mesa
- Gestión de caja y cierre del día
- Historial de transacciones

### 📦 Módulo 2 — Inventario
- Registro de insumos (entradas y salidas)
- Alertas automáticas de stock mínimo
- Reportes de consumo

### 🌐 Módulo 3 — Web Institucional
- Menú digital del restaurante
- Formulario de reservas en línea
- Sección de promociones

### 📊 Módulo 4 — Dashboard
- Panel de métricas de ventas
- Gráficas de inventario
- Indicadores operativos en tiempo real

---

## 🗄️ Base de datos

La base de datos se llama `red_rooster_db`. El script de creación se encuentra en:
```
docs/database-schema.sql
```

---

## 📄 Documentación adicional

Ver carpeta [`/docs`](./docs/) para:
- Wireframes de las pantallas
- Diagrama entidad-relación
- Flujogramas del proceso
- Lean Canvas

---

## 📞 Contacto

**Institución:** UNIMINUTO — Facultad de Ingeniería / Administración de Empresas  
**Semestre:** 2026-2
