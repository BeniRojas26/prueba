import React from 'react';
import './DashboardHeader.css';

export default function DashboardHeader({ nombreCliente = "Juan" }) {
  // TODO: Obtener nombre del cliente desde backend.
  return (
    <div className="dashboard-header-container">
      <h1 className="dashboard-title">Hola {nombreCliente}!</h1>
      <p className="dashboard-subtitle">Bienvenido al Panel de Control</p>
    </div>
  );
}
