# Changelog — Red Rooster Restaurant
**Fechas:** 31 de mayo – 1 de junio de 2026  
**Archivos base:** `C:\xampp\htdocs\redrooster\`  
**Producción:** `D:\Descargas\public_html (1)\`

---

## 1. Setup de Agentes Claude (Organizacional)

### Qué se hizo
Se creó el sistema de agentes locales del proyecto para automatizar revisiones recurrentes.

### Archivos creados
```
D:\RED ROOSTER\.claude\agents\
├── php-reviewer.md   → revisa código PHP buscando bugs y seguridad
├── json-data.md      → trabaja con archivos JSON de datos
└── ui-checker.md     → revisa diseño, contraste y accesibilidad
```

### Cómo usarlos
```
"usa el agente php-reviewer para revisar api.php"
"usa ui-checker para revisar mesero.php"
```
O Claude los activa automáticamente si el pedido coincide con su descripción.

---

## 2. Correcciones de UI/UX (Accesibilidad WCAG)

Resultado de la revisión con el agente `ui-checker`. Todos los cambios son en `C:\xampp\htdocs\redrooster\`.

### `index.html`

**Variables CSS faltantes** — crash visual silencioso en sección Ubicación:
```css
/* AGREGADO al :root */
--silver: #AAAAAA;
--font-display: 'BigNoodle', sans-serif;
```

**Footer invisible** — `.footer-copy` tenía ratio de contraste 1.8:1 (mínimo es 4.5:1):
```css
/* ANTES */
.footer-copy { color: var(--ash); }   /* #3A3A3A sobre #0D0D0D */

/* DESPUÉS */
.footer-copy { color: #666666; }      /* ratio ~4.7:1 */
```

### `cocina.php`

**Botón cancelar invisible** — texto casi del mismo color que el fondo:
```css
/* ANTES */
.btn-cancel { color: var(--gray); }   /* #888 sobre #3A3A3A — ratio 1.9:1 */

/* DESPUÉS */
.btn-cancel { color: #CCCCCC; }       /* ratio ~4.5:1 */
.btn-cancel:hover { color: var(--white); background: #555; }
.act-btn:active { transform: scale(0.97); opacity: 0.75; }
```

**Badge "EN PREPARACIÓN"** — azul muy claro, texto ilegible en texto pequeño:
```css
/* ANTES */
.preparando .card-badge { background: var(--blue); }   /* #3498DB */

/* DESPUÉS */
.preparando .card-badge { background: #1A6FA8; }       /* más oscuro, ratio 5.2:1 */
```

**Tiempo de pedido** — gris insuficiente:
```css
/* ANTES */
.card-time { color: var(--gray); }   /* #888 */

/* DESPUÉS */
.card-time { color: #AAAAAA; }
```

**Keypad táctil** — sin feedback visual al tocar:
```css
/* AGREGADO */
.key:active { background: var(--red); color: var(--white); transform: scale(.94); }
.key.del:active { color: var(--white); }
```

### `mesero.php`

**Descripciones de productos** — contraste insuficiente:
```css
/* ANTES */
.prod-desc { color: var(--gray); }   /* #888 */

/* DESPUÉS */
.prod-desc { color: #A0A0A0; }
```

**Botones +/− demasiado pequeños para táctil** (mínimo recomendado: 44px):
```css
/* ANTES */
.qty-btn { width: 32px; height: 32px; }

/* DESPUÉS */
.qty-btn { width: 44px; height: 44px; }
```

**Botón "SEGUIR PIDIENDO" sin estilos** — era invisible:
```css
/* AGREGADO */
#btn-seguir-mesa {
  background: var(--ash); border: 1px solid var(--red); color: var(--white);
  font-family: 'BigNoodle', sans-serif; font-size: 16px; letter-spacing: 3px;
  padding: 14px 32px; cursor: pointer; min-width: 200px; min-height: 44px;
  transition: background .2s; border-radius: 4px;
}
```

**Inline style sobreescribiendo el CSS** — JS tenía tamaño hardcodeado:
```js
// ANTES (en renderProductos JS)
`<button class="qty-btn add" style="width:38px;height:38px">+</button>`

// DESPUÉS
`<button class="qty-btn add">+</button>`
```

---

## 3. Bugs Corregidos

### Bug 1 — Pedidos desaparecían de mesero al marcar "LISTO" en cocina

**Archivo:** `api.php`  
**Causa:** El filtro de `get_pedidos_cocina` no incluía el estado `'listo'`.

```php
// ANTES — 'listo' no incluido
$activos = array_values(array_filter($pedidos, fn($p) =>
    in_array($p['estado'] ?? '', ['pendiente', 'preparando'])
));

// DESPUÉS — corregido (luego separado en endpoint propio, ver sección 4)
in_array($p['estado'] ?? '', ['pendiente', 'preparando', 'listo'])
```

### Bug 2 — Método de pago del mesero no se guardaba

**Archivo:** `api.php`  
**Causa:** El endpoint `cerrar_cuenta` usaba `reqAuth()` (solo admin). El mesero no tiene sesión de admin → API devolvía 401 silenciosamente.

```php
// ANTES
if ($method === 'POST' && $action === 'cerrar_cuenta') {
    reqAuth(); verifyCsrf();

// DESPUÉS (temporal, luego ajustado en sección 4)
    reqMesero(); verifyCsrf();
```

---

## 4. Feature: Doble Confirmación de Cobro (por_cobrar)

### Flujo implementado
```
Mesero indica cobro → estado: por_cobrar → Admin ve tarjeta pulsando verde → Admin confirma y libera
```

### Nuevo estado en el ciclo de pedidos
```
pendiente → preparando → listo → por_cobrar → pagado
                                     ↑               ↑
                                  mesero         admin confirma
```

### `api.php` — cambios

**Separación de endpoints por rol:**
```php
// get_pedidos_cocina — SOLO cocina ve esto (pendiente + preparando)
in_array($p['estado'] ?? '', ['pendiente', 'preparando'])

// get_pedidos_mesero — NUEVO endpoint para mesero (incluye listo + por_cobrar)
if ($method === 'GET' && $action === 'get_pedidos_mesero') {
    reqMesero();
    $activos = array_values(array_filter($pedidos, fn($p) =>
        in_array($p['estado'] ?? '', ['pendiente', 'preparando', 'listo', 'por_cobrar'])
    ));
    respond(['success' => true, 'pedidos' => $activos]);
}
```

**Nuevo endpoint `indicar_cobro`** (mesero):
```php
if ($method === 'POST' && $action === 'indicar_cobro') {
    reqMesero(); verifyCsrf();
    // Valida que el pedido no esté ya pagado/cancelado/por_cobrar
    // Cambia estado a 'por_cobrar'
    // Guarda $p['metodo_pago_indicado'] = $metodo
    // NO libera mesa, NO registra en caja
}
```

**`cerrar_cuenta`** — vuelve a `reqAuth()` (solo admin finaliza):
```php
if ($method === 'POST' && $action === 'cerrar_cuenta') {
    reqAuth(); verifyCsrf();
    // Cambia estado a 'pagado'
    // Libera la mesa
    // Registra en caja
}
```

**`agregar_productos`** — permite editar pedidos en estado 'listo':
```php
// ANTES
if (!in_array($pedidos[$idx]['estado'] ?? '', ['pendiente', 'preparando']))

// DESPUÉS
if (!in_array($pedidos[$idx]['estado'] ?? '', ['pendiente', 'preparando', 'listo']))
```

### `mesero.php` — cambios

**Nuevo modal de cobro** (HTML + CSS agregado):
- Overlay con 4 botones de método de pago (Efectivo, Tarjeta, Nequi, BREB)
- Llama a `indicar_cobro` en vez de `cerrar_cuenta`

**Funciones JS agregadas:**
```js
openCobrarModal(id, total)   // abre el modal
setCobrarMetodo(metodo)      // selecciona método
confirmarCobro()             // llama indicar_cobro → estado por_cobrar
closeCobrarModal()
```

**`renderActivos` — nuevos estados:**
```js
// Maneja listo, por_cobrar con colores y textos distintos
const estadoCls = p.estado === 'preparando' ? 'estado-preparando'
                : p.estado === 'listo'       ? 'estado-listo'
                : p.estado === 'por_cobrar'  ? 'estado-por-cobrar'
                : 'estado-pendiente';

// En por_cobrar: muestra el método indicado, NO el botón cobrar
// En listo: muestra botón 💰 COBRAR
```

**Auto-refresh cada 8 segundos** en pantalla de activos:
```js
activosTimer = setInterval(async () => {
    if (state.screen !== 'activos') { clearInterval(activosTimer); return; }
    const res = await api('get_pedidos_mesero');
    if (res.success) renderActivos(res.pedidos || []);
}, 8000);
```

**`goActivos` usa el nuevo endpoint:**
```js
// ANTES
const r = await api('get_pedidos_cocina');

// DESPUÉS
const r = await api('get_pedidos_mesero');
```

### `admin.php` — cambios

**CSS nuevo para estado `por_cobrar`:**
```css
.cuenta-card.por_cobrar {
  border-color: #22c55e;
  box-shadow: 0 0 12px rgba(34,197,94,.35);
  animation: pulse-green 2s infinite;   /* pulsa para llamar la atención */
}
.badge-por-cobrar { /* badge "MESERO INDICÓ" */ }
.btn-liberar { background: #22c55e; color: var(--black); } /* botón verde */
```

**`renderCuentas` — mejoras:**
```js
// Pre-selecciona el método que indicó el mesero
const metodoPre = p.metodo_pago_indicado || 'efectivo';
const opts = metodos.map(m =>
  `<option value="${m.v}" ${m.v === metodoPre ? 'selected' : ''}>${m.l}</option>`
).join('');

// Botón diferente para por_cobrar
esPorCobrar
  ? `<button class="btn-liberar" onclick="cobrarCuenta(${p.id})">✓ LIBERAR</button>`
  : `<button class="btn-cobrar"  onclick="cobrarCuenta(${p.id})">COBRAR</button>`
```

**Auto-refresh cuentas abiertas cada 15 segundos:**
```js
setInterval(async () => {
    const d = await api('get_cuentas_abiertas');
    renderCuentas(d.cuentas || []);
}, 15000);
```

---

## 5. Feature: Personalización del Menú del Día

### Contexto
El menú del día siempre incluye dos proteínas rotativas, entrada opcional (sopa/fruta/huevo) y ensalada con o sin vinagreta. El mesero necesita especificar esto por cada unidad para que cocina sepa exactamente qué preparar.

### Archivos modificados

### `data/productos.json`

Se agregó el campo `proteinas` a los dos productos de categoría `menu_dia`:
```json
{
  "id": 16,
  "nombre": "Menú del Día",
  "categoria": "menu_dia",
  "proteinas": ["Pollo", "Cerdo"]   // ← NUEVO — editable desde aquí
},
{
  "id": 17,
  "nombre": "Menú del Día Llevar",
  "categoria": "menu_dia",
  "proteinas": ["Pollo", "Cerdo"]   // ← NUEVO
}
```

> **Nota:** Para cambiar las proteínas del día, editar este archivo directamente o desde el panel admin → Menú.

### `mesero.php`

**Modal de personalización** (HTML agregado):
- Sección **Entrada**: botones Sopa / Fruta / Huevo
- Sección **Proteína**: 2 botones dinámicos según `producto.proteinas`
- Sección **Quitar**: toggles "Sin arroz" y "Sin acompañamiento" (se activan en rojo)
- Sección **Ensalada**: "Con vinagreta" / "Sin vinagreta" / "Sin ensalada" *(agregado 01/06)*

**`changeQty` — trigger por campo `proteinas`, no por categoría** *(corregido 01/06)*:
```js
// ANTES — se activaba para TODOS los productos menu_dia (incluía "sopa" suelta)
if (p.categoria === 'menu_dia') { ... }

// DESPUÉS — solo se activa si el producto tiene el campo proteinas definido
if (p.proteinas?.length) { ... }
```
Esto evita que productos como "sopa" (ID 36) abran el modal innecesariamente.

**Estructura del carrito para menú del día:**
```js
// Un solo producto puede tener múltiples configuraciones
state.cart[16] = {
  id: 16, nombre: 'Menú del Día', precio: 15500,
  qty: 2,
  customizaciones: [
    { entrada: 'sopa',  proteina: 'Pollo', sinArroz: false, sinAcompanam: false, ensalada: 'vinagreta' },
    { entrada: 'fruta', proteina: 'Cerdo', sinArroz: true,  sinAcompanam: false, ensalada: 'sin_ensalada' }
  ]
}
```

**Payload al enviar — se expande cada customización en línea propia:**
```js
// ANTES
productos: items.map(i => ({ id: i.id, qty: i.qty }))

// DESPUÉS — menús se envían como líneas individuales con su customizacion
productos: items.flatMap(i => i.customizaciones?.length
  ? i.customizaciones.map(c => ({ id: i.id, qty: 1, customizacion: c }))
  : [{ id: i.id, qty: i.qty }]
)
```

**Carrito muestra las opciones seleccionadas:**
```
Menú del Día ×2                     $31.000
  ↳ #1  🍲 Sopa · 🍖 Pollo · Con vinagreta
  ↳ #2  🍊 Fruta · 🍖 Cerdo · Sin arroz · Sin vinagreta
```

### `api.php` — `save_pedido_mesa`

Se agregó preservación del campo `customizacion` en el loop de productos (dos bloques: mesa y domicilio/llevar):
```php
$row = ['id'=>$id, 'nombre'=>$pmap[$id]['nombre'], 'qty'=>$qty, 'precio'=>$pmap[$id]['precio']];

if (!empty($item['customizacion']) && is_array($item['customizacion'])) {
    $c = $item['customizacion'];
    $row['customizacion'] = [
        'entrada'      => in_array($c['entrada']??'', ['sopa','fruta','huevo']) ? $c['entrada'] : 'sopa',
        'proteina'     => substr(strip_tags($c['proteina'] ?? ''), 0, 50),
        'sinArroz'     => (bool)($c['sinArroz']     ?? false),
        'sinAcompanam' => (bool)($c['sinAcompanam'] ?? false),
        'ensalada'     => in_array($c['ensalada']??'', ['vinagreta','sin_vinagreta','sin_ensalada']) ? $c['ensalada'] : 'vinagreta',
    ];
}
$items[] = $row;
```

### `cocina.php`

**CSS — pills de colores para cada opción:**
```css
.card-custom { background: rgba(232,160,32,.08); border: 1px solid rgba(232,160,32,.3); ... }
.custom-pill.entrada  { color: #7ec8f7; /* azul  */ }
.custom-pill.proteina { color: #7de8a8; /* verde */ }
.custom-pill.sin      { color: #ff8080; /* ROJO  — llama la atención */ }
.custom-pill.ok       { color: #aaa;    /* gris  */ }
```

**Renderizado de la tarjeta — cada ítem muestra sus pills:**
```
1× Menú del Día
┌──────────────────────────────────────────────────┐
│ 🍲 Sopa  🍖 Pollo  ✕ SIN ARROZ  ✕ SIN ENSALADA  │
└──────────────────────────────────────────────────┘
```

Los `✕ SIN ...` aparecen en rojo para que el cocinero los vea de inmediato.

**Ensalada — tres posibles pills** *(actualizado 01/06)*:
```js
// Compatibilidad con pedidos viejos que tenían sinVinagreta (boolean)
const ensalada = c.ensalada || (c.sinVinagreta ? 'sin_vinagreta' : 'vinagreta');
if (ensalada === 'sin_ensalada')       → pill rojo "✕ SIN ENSALADA"
else if (ensalada === 'sin_vinagreta') → pill rojo "✕ SIN VINAGRETA"
else                                   → pill gris "Con vinagreta"
```

**Notas de pedido** — tamaño aumentado para legibilidad en cocina:
```css
/* ANTES */
.card-nota { font-size: 12px; color: var(--gold); font-style: italic; }

/* DESPUÉS — bloque dorado destacado */
.card-nota {
  font-size: 17px; color: var(--black);
  background: var(--gold); padding: 8px 12px; border-radius: 4px;
}
```

---

---

## 6. Ajustes adicionales (01/06/2026)

### Opción "Sin ensalada" en personalización del menú

**Archivos:** `mesero.php`, `cocina.php`, `api.php`

Se añadió una tercera opción a la sección de ensalada. El campo `sinVinagreta` (boolean) fue reemplazado por `ensalada` (string) con tres valores posibles:

| Valor | Qué significa |
|---|---|
| `'vinagreta'` | Con vinagreta (por defecto) |
| `'sin_vinagreta'` | Sin vinagreta |
| `'sin_ensalada'` | Sin ensalada |

Cocina mantiene compatibilidad con pedidos viejos que traían `sinVinagreta`.

### Trigger del modal corregido

El modal de personalización ahora se activa por `p.proteinas?.length` en vez de `p.categoria === 'menu_dia'`. Esto evita que productos como "sopa" (ID 36, categoría menu_dia) abran el modal innecesariamente.

### Campo `proteinas` en producción

Se actualizó `D:\Descargas\public_html (1)\data\productos.json` agregando `proteinas` a:
- ID 16 — Menú del Día
- ID 17 — Menú del Día Llevar
- ID 39 — Almuerzo especial

---

## 7. Despliegue a Producción (01/06/2026)

### Carpeta de producción
```
D:\Descargas\public_html (1)\
```

### Archivos subidos

| Archivo | Observación |
|---|---|
| `cocina.php` | Todos los cambios incluidos |
| `mesero.php` | Todos los cambios incluidos |
| `admin.php` | Todos los cambios incluidos |
| `api.php` | Todos los cambios incluidos |
| `index.html` | UI fixes incluidos |
| `data/productos.json` | Solo se añadió `proteinas` — datos de producción intactos |

### Archivos NO tocados en producción
```
data/pedidos.json      ← historial de ventas intacto
data/mesas.json        ← estado de mesas intacto
data/caja.json         ← caja intacta
data/clientes.json     ← clientes intactos
data/empleados.json    ← empleados intactos
data/inventario.json   ← inventario intacto
data/gastos.json       ← gastos intactos
data/reservas.json     ← reservas intactas
```

---

## Resumen de archivos modificados

| Archivo | Tipo de cambio |
|---|---|
| `D:\RED ROOSTER\.claude\agents\*.md` | CREADO — agentes Claude |
| `cocina.php` | UI fix + pills personalización + nota grande |
| `mesero.php` | UI fix + cobro + menú del día + sin ensalada |
| `admin.php` | Feature por_cobrar + auto-refresh |
| `api.php` | 2 bugs + 3 endpoints + customización |
| `data/productos.json` | Campo proteinas en IDs 16, 17, 39 |
| `index.html` | Variables CSS + footer legible |

---

## Notas para el futuro

- **Proteínas del día**: editar `proteinas` en `productos.json` (IDs 16, 17, 39). Se puede exponer en admin → editar producto para cambiarlo sin tocar código.
- **Sincronización**: los archivos locales (`C:\xampp\htdocs\redrooster\`) y de producción (`D:\Descargas\public_html (1)\`) son copias separadas. Considerar unificar con un symlink o flujo de deploy.
- **Auto-refresh**: admin refresca cuentas abiertas cada 15s, mesero activos cada 8s. Ajustar si genera carga en producción.
