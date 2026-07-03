'use strict';

// Cargar variables de entorno primero (antes de cualquier otro require)
require('./config/environment');

const app    = require('./app');
const logger = require('./shared/logger');
const env    = require('./config/environment');

const server = app.listen(env.server.port, () => {
    logger.info(`Red Rooster API corriendo en http://localhost:${env.server.port}`);
    logger.info(`Entorno: ${env.server.env}`);
});

// Graceful shutdown: al recibir SIGTERM/SIGINT, espera que terminen
// los requests activos antes de cerrar. Evita respuestas cortadas.
const shutdown = (signal) => {
    logger.info(`[Shutdown] Señal ${signal} recibida. Cerrando servidor...`);
    server.close(() => {
        logger.info('[Shutdown] Servidor cerrado correctamente.');
        process.exit(0);
    });

    // Si no cierra en 10s, forzar salida
    setTimeout(() => {
        logger.error('[Shutdown] Timeout forzando salida.');
        process.exit(1);
    }, 10_000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT',  () => shutdown('SIGINT'));

// Captura errores de promesas no manejadas (no silenciarlos)
process.on('unhandledRejection', (reason) => {
    logger.error('[UnhandledRejection]', { reason: String(reason) });
});

process.on('uncaughtException', (err) => {
    logger.error('[UncaughtException]', { message: err.message, stack: err.stack });
    process.exit(1);
});
