'use strict';

const helmet      = require('helmet');
const rateLimit   = require('express-rate-limit');
const cors        = require('cors');
const hpp         = require('hpp');
const env         = require('../../../config/environment');
const AppError    = require('../../../shared/AppError');

// ─── CORS ────────────────────────────────────────────────────────────────────
// Lista blanca explícita: solo el frontend React puede llamar a esta API.
// Wildcard (*) en producción es un error de seguridad.
const corsOptions = {
    origin(origin, callback) {
        const allowed = [env.security.frontendUrl];
        // En desarrollo también permitir requests sin origin (ej: Postman, curl)
        if (!origin || allowed.includes(origin)) return callback(null, true);
        callback(new AppError('Origen no permitido por CORS', 403, 'CORS_BLOCKED'));
    },
    credentials:         true,           // Permite cookies (para refresh token)
    methods:             ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders:      ['Content-Type', 'Authorization', 'X-Request-ID'],
    exposedHeaders:      ['X-Request-ID'],
    maxAge:              86400,           // Cache preflight 24h
};

// ─── RATE LIMITER GENERAL ─────────────────────────────────────────────────────
const generalLimiter = rateLimit({
    windowMs:         env.security.rateLimitWindow,
    max:              env.security.rateLimitMax,
    standardHeaders:  true,
    legacyHeaders:    false,
    keyGenerator:     req => req.ip,
    handler(req, res) {
        res.status(429).json({
            error: 'Demasiadas solicitudes. Intenta en unos minutos.',
            code:  'RATE_LIMIT_EXCEEDED',
        });
    },
});

// ─── RATE LIMITER DE AUTENTICACIÓN (más estricto) ─────────────────────────────
// 10 intentos de login por IP cada 15 min previene brute force
const authLimiter = rateLimit({
    windowMs:        env.security.rateLimitWindow,
    max:             env.security.authRateLimitMax,
    standardHeaders: true,
    legacyHeaders:   false,
    skipSuccessfulRequests: true,   // No penalizar logins exitosos
    handler(req, res) {
        res.status(429).json({
            error: 'Demasiados intentos de autenticación. Espera 15 minutos.',
            code:  'AUTH_RATE_LIMIT',
        });
    },
});

// ─── HELMET (Security Headers) ────────────────────────────────────────────────
const helmetConfig = helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'none'"],
            scriptSrc:  ["'none'"],
        },
    },
    crossOriginEmbedderPolicy: true,
    crossOriginOpenerPolicy:   true,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    dnsPrefetchControl:        { allow: false },
    frameguard:                { action: 'deny' },          // X-Frame-Options: DENY
    hidePoweredBy:             true,                        // Elimina X-Powered-By: Express
    hsts:                      { maxAge: 31536000, includeSubDomains: true, preload: true },
    ieNoOpen:                  true,
    noSniff:                   true,                        // X-Content-Type-Options: nosniff
    referrerPolicy:            { policy: 'no-referrer' },
    xssFilter:                 true,
});

module.exports = { corsOptions, generalLimiter, authLimiter, helmetConfig, hpp };
