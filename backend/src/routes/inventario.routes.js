const express = require('express');
const router = express.Router();
router.get('/',     (req, res) => res.json({ message: 'GET inventario - próximamente' }));
router.post('/',    (req, res) => res.json({ message: 'POST insumo - próximamente' }));
router.put('/:id',  (req, res) => res.json({ message: `PUT insumo ${req.params.id} - próximamente` }));
module.exports = router;
