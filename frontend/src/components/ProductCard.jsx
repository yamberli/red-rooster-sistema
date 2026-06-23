import React from 'react';
import { Plus } from 'lucide-react';
import './ProductCard.css';

const ProductCard = ({ producto, onAdd }) => {
  // Formatear precio a pesos colombianos
  const precioFormateado = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0
  }).format(producto.precio);

  // Imagen por defecto si no tiene
  const imagen = producto.imagen_url || 'https://images.unsplash.com/photo-1598514982205-f36b96d1e8d4?auto=format&fit=crop&q=80&w=400';

  return (
    <div className="product-card" onClick={() => onAdd(producto)}>
      <div className="product-image" style={{ backgroundImage: `url(${imagen})` }}>
        <button className="add-btn">
          <Plus size={20} />
        </button>
      </div>
      <div className="product-info">
        <h3>{producto.nombre}</h3>
        <p className="product-desc">{producto.descripcion || 'Delicioso plato del viejo oeste.'}</p>
        <span className="product-price">{precioFormateado}</span>
      </div>
    </div>
  );
};

export default ProductCard;
