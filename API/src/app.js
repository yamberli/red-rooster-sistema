'use strict';

const express  = require('express');
const cors     = require('cors');
const hpp      = require('hpp');

const { helmetConfig, corsOptions, generalLimiter } = require('./interfaces/http/middleware/security.middleware');
const { errorHandler, notFound } = require('./interfaces/http/middleware/errorHandler.middleware');
const routes   = require('./interfaces/index');
const logger   = require('./shared/logger');

const app = express();

// ── 1. Seguridad (primer middleware — siempre) ────────────────────────────────
app.use(helmetConfig);
app.use(cors(corsOptions));

// ── 2. Parseo de requests ─────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));      // Limita payload (previene DoS)
app.use(express.urlencoded({ extended: false, limit: '10kb' }));
app.use(hpp());                                 // Previene HTTP Parameter Pollution

// ── 3. Rate limiting general ──────────────────────────────────────────────────
app.use('/api/', generalLimiter);

// ── 4. Request ID para trazabilidad ──────────────────────────────────────────
app.use((req, res, next) => {
    req.requestId = require('crypto').randomUUID();
    res.setHeader('X-Request-ID', req.requestId);
    next();
});

// ── 5. Log de requests entrantes (solo en dev) ────────────────────────────────
if (process.env.NODE_ENV !== 'production') {
    app.use((req, res, next) => {
        logger.debug(`→ ${req.method} ${req.path}`);
        next();
    });
}

// ── 6. Health check y raíz ───────────────────────────────────────────────────
app.get('/', (req, res) => {
    res.json({ api: 'Red Rooster Restaurant API', version: '2.0.0', docs: '/api/v1' });
});

app.get('/health', (req, res) => {
    res.json({ status: 'ok', ts: new Date().toISOString() });
});

// ── 7. Rutas de la API ────────────────────────────────────────────────────────
app.use('/api/v1', routes);

// ── 8. 404 y error handler (siempre al final) ─────────────────────────────────
app.use(notFound);
app.use(errorHandler);

module.exports = app;
