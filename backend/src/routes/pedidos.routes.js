const express = require('express');
const router = express.Router();
router.get('/',     (req, res) => res.json({ message: 'GET pedidos - próximamente' }));
router.post('/',    (req, res) => res.json({ message: 'POST pedido - próximamente' }));
router.put('/:id',  (req, res) => res.json({ message: `PUT pedido ${req.params.id} - próximamente` }));
module.exports = router;
