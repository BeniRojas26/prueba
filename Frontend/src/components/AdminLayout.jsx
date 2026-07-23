// src/components/AdminLayout.jsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar/Sidebar'; // Ajusta la ruta a tu Sidebar
import './AdminLayout.css';

export default function AdminLayout() {
  return (
    <div className="admin-layout" style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar fijo a la izquierda */}
      <Sidebar />
      
      {/* Contenido dinámico a la derecha */}
      <main className="admin-content" style={{ flex: 1, overflowY: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
}