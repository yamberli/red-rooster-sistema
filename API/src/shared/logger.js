'use strict';

const { createLogger, format, transports } = require('winston');
const { combine, timestamp, printf, colorize, errors } = format;

const SENSITIVE_KEYS = ['password', 'pin', 'token', 'secret', 'authorization'];

// Redacta cualquier campo sensible ANTES de que llegue al log
const redactSensitive = format((info) => {
    if (info.meta && typeof info.meta === 'object') {
        SENSITIVE_KEYS.forEach(key => {
            if (info.meta[key]) info.meta[key] = '[REDACTED]';
        });
    }
    return info;
})();

const devFormat = combine(
    colorize(),
    timestamp({ format: 'HH:mm:ss' }),
    errors({ stack: true }),
    redactSensitive,
    printf(({ level, message, timestamp, stack }) =>
        `${timestamp} [${level}] ${message}${stack ? '\n' + stack : ''}`
    )
);

const prodFormat = combine(
    timestamp(),
    errors({ stack: true }),
    redactSensitive,
    format.json()
);

const logger = createLogger({
    level:      process.env.NODE_ENV === 'production' ? 'warn' : 'debug',
    format:     process.env.NODE_ENV === 'production' ? prodFormat : devFormat,
    transports: [
        new transports.Console(),
        ...(process.env.NODE_ENV === 'production'
            ? [new transports.File({ filename: 'logs/error.log', level: 'error' })]
            : [])
    ],
    // No propagar excepciones no manejadas al proceso, el handler las gestiona
    exitOnError: false,
});

module.exports = logger;
