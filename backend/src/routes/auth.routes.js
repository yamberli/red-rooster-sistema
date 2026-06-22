const express = require('express');
const router = express.Router();
// Rutas de autenticación (login / logout)
// TODO: implementar controladores
router.post('/login',  (req, res) => res.json({ message: 'Login - próximamente' }));
router.post('/logout', (req, res) => res.json({ message: 'Logout - próximamente' }));
module.exports = router;
