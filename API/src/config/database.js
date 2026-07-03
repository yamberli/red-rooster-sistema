'use strict';

const mysql  = require('mysql2/promise');
const env    = require('./environment');
const logger = require('../shared/logger');

const pool = mysql.createPool({
    host:               env.db.host,
    port:               env.db.port,
    user:               env.db.user,
    password:           env.db.password,
    database:           env.db.name,
    waitForConnections: true,
    connectionLimit:    10,
    queueLimit:         0,
    timezone:           '-05:00',   // Bogotá (UTC-5)
    charset:            'utf8mb4',
});

// Verifica la conexión al arrancar; falla rápido si MySQL no está disponible
pool.getConnection()
    .then(conn => {
        logger.info(`[DB] Conectado a MySQL — ${env.db.host}/${env.db.name}`);
        conn.release();
    })
    .catch(err => {
        logger.error('[DB] No se pudo conectar a MySQL:', err.message);
        process.exit(1);
    });

module.exports = pool;
