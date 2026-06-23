const pool = require('../config/database');

// 1. Obtener todos los productos (READ)
const getProductos = async (req, res) => {
  try {
    const query = `
      SELECT p.*, c.nombre as categoria_nombre 
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      ORDER BY p.categoria_id, p.nombre
    `;
    const [rows] = await pool.query(query);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener productos', detalle: error.message });
  }
};

// 2. Obtener un solo producto por su ID
const getProductoById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM productos WHERE id = ?', [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener el producto', detalle: error.message });
  }
};

// 3. Crear un nuevo producto (CREATE)
const createProducto = async (req, res) => {
  try {
    const { nombre, descripcion, precio, categoria_id, disponible, imagen_url } = req.body;
    
    // Validación de seguridad básica
    if (!nombre || !precio) {
      return res.status(400).json({ error: 'El nombre y el precio son obligatorios' });
    }

    const query = `
      INSERT INTO productos (nombre, descripcion, precio, categoria_id, disponible, imagen_url)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await pool.query(query, [
      nombre, 
      descripcion || null, 
      precio, 
      categoria_id || null, 
      disponible !== undefined ? disponible : true, 
      imagen_url || null
    ]);

    res.status(201).json({ 
      mensaje: '✅ Producto creado exitosamente', 
      id: result.insertId 
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al crear el producto', detalle: error.message });
  }
};

// 4. Actualizar un producto existente (UPDATE)
const updateProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, precio, categoria_id, disponible, imagen_url } = req.body;

    const query = `
      UPDATE productos 
      SET nombre = ?, descripcion = ?, precio = ?, categoria_id = ?, disponible = ?, imagen_url = ?
      WHERE id = ?
    `;
    const [result] = await pool.query(query, [
      nombre, 
      descripcion || null, 
      precio, 
      categoria_id || null, 
      disponible !== undefined ? disponible : true, 
      imagen_url || null,
      id
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json({ mensaje: '✅ Producto actualizado exitosamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar el producto', detalle: error.message });
  }
};

// 5. Eliminar un producto (DELETE)
const deleteProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM productos WHERE id = ?', [id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json({ mensaje: '🗑️ Producto eliminado exitosamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar el producto', detalle: error.message });
  }
};

// Exportamos todas las funciones para poder usarlas en las rutas
module.exports = {
  getProductos,
  getProductoById,
  createProducto,
  updateProducto,
  deleteProducto
};
