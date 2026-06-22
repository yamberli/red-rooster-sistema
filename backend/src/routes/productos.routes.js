const express = require('express');
const router = express.Router();
router.get('/',     (req, res) => res.json({ message: 'GET productos - próximamente' }));
router.post('/',    (req, res) => res.json({ message: 'POST producto - próximamente' }));
router.put('/:id',  (req, res) => res.json({ message: `PUT producto ${req.params.id} - próximamente` }));
router.delete('/:id',(req, res) => res.json({ message: `DELETE producto ${req.params.id} - próximamente` }));
module.exports = router;
