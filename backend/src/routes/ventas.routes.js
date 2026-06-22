const express = require('express');
const router = express.Router();
router.get('/',  (req, res) => res.json({ message: 'GET ventas - próximamente' }));
router.post('/', (req, res) => res.json({ message: 'POST venta - próximamente' }));
module.exports = router;
