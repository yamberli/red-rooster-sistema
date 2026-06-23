import React from 'react';
import { ChefHat, Clock } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const date = new Date().toLocaleDateString('es-CO', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
  });

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <ChefHat className="navbar-logo" size={28} />
        <h1>Red Rooster</h1>
      </div>
      
      <div className="navbar-info">
        <div className="navbar-date">
          <Clock size={16} />
          <span>{date}</span>
        </div>
        <div className="navbar-user">
          <div className="avatar">C</div>
          <span>Cristian (Admin)</span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
