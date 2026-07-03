'use strict';

require('dotenv').config();

// Falla rápido al arrancar si faltan variables críticas.
// Es mejor fallar en startup que fallar en runtime con un error críptico.
const REQUIRED = [
    'DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME',
    'JWT_ACCESS_SECRET',
];

const missing = REQUIRED.filter(key => !process.env[key]);
if (missing.length > 0) {
    console.error(`[STARTUP] Variables de entorno faltantes: ${missing.join(', ')}`);
    process.exit(1);
}

module.exports = {
    db: {
        host:     process.env.DB_HOST,
        port:     Number(process.env.DB_PORT) || 3306,
        user:     process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        name:     process.env.DB_NAME,
    },
    server: {
        port:    Number(process.env.PORT) || 3001,
        env:     process.env.NODE_ENV || 'development',
        isProd:  process.env.NODE_ENV === 'production',
    },
    jwt: {
        accessSecret:       process.env.JWT_ACCESS_SECRET,
        refreshSecret:      process.env.JWT_REFRESH_SECRET,
        accessExpiresIn:    process.env.JWT_ACCESS_EXPIRES_IN  || '15m',
        refreshExpiresIn:   process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    },
    security: {
        bcryptRounds:     Number(process.env.BCRYPT_ROUNDS) || 12,
        rateLimitWindow:  Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
        rateLimitMax:     Number(process.env.RATE_LIMIT_MAX) || 100,
        authRateLimitMax: Number(process.env.AUTH_RATE_LIMIT_MAX) || 10,
        frontendUrl:      process.env.FRONTEND_URL || 'http://localhost:5173',
    },
};
