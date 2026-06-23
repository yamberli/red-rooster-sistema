import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import Cart from '../components/Cart';
import './POS.css';

const POS = () => {
  const [productos, setProductos] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Cargar productos desde el backend
  useEffect(() => {
    const fetchProductos = async () => {
      try {
        const response = await axios.get('http://localhost:3001/api/productos');
        setProductos(response.data);
      } catch (error) {
        console.error('Error al cargar productos:', error);
        alert('Error al conectar con la base de datos');
      } finally {
        setLoading(false);
      }
    };

    fetchProductos();
  }, []);

  // Agregar producto al carrito
  const handleAddToCart = (producto) => {
    setCartItems(prevItems => {
      const existing = prevItems.find(item => item.id === producto.id);
      if (existing) {
        return prevItems.map(item => 
          item.id === producto.id 
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }
      return [...prevItems, { ...producto, cantidad: 1 }];
    });
  };

  // Quitar producto del carrito
  const handleRemoveFromCart = (index) => {
    setCartItems(prevItems => prevItems.filter((_, i) => i !== index));
  };

  // Vaciar carrito
  const handleClearCart = () => {
    if(window.confirm('¿Estás seguro de cancelar este pedido?')) {
      setCartItems([]);
    }
  };

  return (
    <div className="layout-container">
      <div className="main-content">
        <Navbar />
        
        <div className="pos-content">
          <div className="products-section">
            <h2 className="section-title">Menú Red Rooster</h2>
            
            {loading ? (
              <p className="loading-text">Cargando menú desde la cocina...</p>
            ) : (
              <div className="products-grid">
                {productos.map(prod => (
                  <ProductCard 
                    key={prod.id} 
                    producto={prod} 
                    onAdd={handleAddToCart} 
                  />
                ))}
              </div>
            )}
          </div>
          
          <Cart 
            items={cartItems} 
            onRemove={handleRemoveFromCart}
            onClear={handleClearCart}
          />
        </div>
      </div>
    </div>
  );
};

export default POS;
