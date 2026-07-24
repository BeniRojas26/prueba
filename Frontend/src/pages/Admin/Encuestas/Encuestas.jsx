import React, { useState } from "react";
import "./Encuestas.css";
import Sidebar from "../../../components/Sidebar/Sidebar";

export default function Encuestas() {

  const [activarMenu, setActivarMenu] = useState("eventos");

  const calificaciones = [
    { estrellas: 5, cantidad: 98, porcentaje: "70%" },
    { estrellas: 4, cantidad: 32, porcentaje: "25%" },
    { estrellas: 3, cantidad: 8, porcentaje: "6%" },
    { estrellas: 2, cantidad: 3, porcentaje: "2%" },
    { estrellas: 1, cantidad: 1, porcentaje: "1%" },
  ];

  const comentarios = [
    {
      id: 1,
      nombre: "María García",
      comentario:
        "¡Servicio excepcional! Los cocteles estuvieron increíbles y el equipo fue muy muy profesional.",
      fecha: "10 Mar 2025",
      estrellas: 5,
    },
  ];

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />
      <div className="encuestas-container">
        {/* Encabezado */}
        <header className="encuestas-header">
          <h1>Encuestas de satisfacción</h1>
          <p>Análisis de retroalimentación de clientes</p>
        </header>

        {/* Tarjetas Superiores de Métricas */}
        <div className="encuestas-kpis">
          <div className="kpi-card">
            <div className="kpi-icon">💬</div>
            <h2>100</h2>
            <p>Total de respuestas</p>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon">⭐</div>
            <h2>4.8</h2>
            <p>Calificación promedio</p>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon kpi-badge">📈</div>
            <h2>69%</h2>
            <p>5 estrellas</p>
          </div>
        </div>

        {/* Sección Inferior: Distribución y Comentarios */}
        <div className="encuestas-grid">
          {/* Distribución de Calificaciones */}
          <div className="card-panel">
            <h3>Distribución de Calificaciones</h3>
            <div className="ratings-list">
              {calificaciones.map((item) => (
                <div key={item.estrellas} className="rating-row">
                  <span className="star-label">{item.estrellas} ⭐</span>
                  <div className="progress-bar-bg">
                    <div
                      className="progress-bar-fill"
                      style={{ width: item.porcentaje }}
                    ></div>
                  </div>
                  <span className="count-label">{item.cantidad}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Comentarios Recientes */}
          <div className="card-panel">
            <h3>Comentarios Recientes</h3>
            <div className="comments-list">
              {comentarios.map((item) => (
                <div key={item.id} className="comment-card">
                  <div className="comment-header">
                    <strong>{item.nombre}</strong>
                    <span className="stars">{"⭐".repeat(item.estrellas)}</span>
                  </div>
                  <p className="comment-text">"{item.comentario}"</p>
                  <span className="comment-date">{item.fecha}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
