import React from 'react';
import { Trash2, Receipt } from 'lucide-react';
import './Cart.css';

const Cart = ({ items, onRemove, onClear }) => {
  const formatCOP = (valor) => new Intl.NumberFormat('es-CO', {
    style: 'currency', currency: 'COP', minimumFractionDigits: 0
  }).format(valor);

  const total = items.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);

  return (
    <aside className="cart-sidebar">
      <div className="cart-header">
        <h2><Receipt size={24} /> Ticket #001</h2>
        <span className="table-badge">Mesa 1</span>
      </div>

      <div className="cart-items">
        {items.length === 0 ? (
          <div className="empty-cart">
            <p>El ticket está vacío.</p>
            <p>Selecciona productos del menú.</p>
          </div>
        ) : (
          items.map((item, index) => (
            <div key={index} className="cart-item">
              <div className="item-qty">{item.cantidad}x</div>
              <div className="item-details">
                <span className="item-name">{item.nombre}</span>
                <span className="item-price">{formatCOP(item.precio * item.cantidad)}</span>
              </div>
              <button className="btn-icon delete-btn" onClick={() => onRemove(index)}>
                <Trash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>

      <div className="cart-footer">
        <div className="cart-total">
          <span>Total a cobrar</span>
          <span className="total-amount">{formatCOP(total)}</span>
        </div>
        <div className="cart-actions">
          <button className="btn-secondary" onClick={onClear} disabled={items.length === 0}>
            Cancelar
          </button>
          <button className="btn-primary" disabled={items.length === 0} onClick={() => alert('¡Pedido enviado a cocina!')}>
            Enviar Pedido
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Cart;
