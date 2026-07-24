import React, {useState} from "react";
import "./Reportes.css";
import Sidebar from "../../../components/Sidebar/Sidebar";

export default function Reportes() {
  const [activarMenu, setActivarMenu] = useState("eventos");

  const kpis = [
    {
      id: 1,
      icon: "👥",
      valor: "156",
      titulo: "Clientes",
      cambio: "↗ 12%",
      positivo: true,
    },
    {
      id: 2,
      icon: "📅",
      valor: "89",
      titulo: "Eventos realizados",
      cambio: "↗ 8%",
      positivo: true,
    },
    {
      id: 3,
      icon: "$",
      valor: "$1,250,000",
      titulo: "Ingresos totales",
      cambio: "↗ 23%",
      positivo: true,
    },
    {
      id: 4,
      icon: "📄",
      valor: "234",
      titulo: "Cotizaciones",
      cambio: "↘ 5%",
      positivo: false,
    },
    {
      id: 5,
      icon: "⭐",
      valor: "4.8",
      titulo: "Satisfacción",
      cambio: "↗ 0.2",
      positivo: true,
    },
  ];

  const eventosPorTipo = [
    { tipo: "Bodas", porcentaje: "35%", color: "#c88d7c" },
    { tipo: "Corporativos", porcentaje: "25%", color: "#e0ab9b" },
    { tipo: "XV Años", porcentaje: "20%", color: "#f2d3c7" },
    { tipo: "Cumpleaños", porcentaje: "15%", color: "#ebd07b" },
    { tipo: "Otros", porcentaje: "5%", color: "#dcdcdc" },
  ];

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />

      <div className="reportes-container">
        {/* Encabezado */}
        <header className="reportes-header">
          <h1>Reportes</h1>
          <p>Estadísticas y métricas del negocio</p>
        </header>

        {/* Tarjetas KPI Superiores */}
        <div className="reportes-kpis">
          {kpis.map((kpi) => (
            <div key={kpi.id} className="reporte-kpi-card">
              <div className="kpi-top">
                <span className="kpi-icon-badge">{kpi.icon}</span>
                <span
                  className={`kpi-change ${kpi.positivo ? "positive" : "negative"}`}
                >
                  {kpi.cambio}
                </span>
              </div>
              <h2>{kpi.valor}</h2>
              <p>{kpi.titulo}</p>
            </div>
          ))}
        </div>

        {/* Fila Central: Ingresos y Eventos por tipo */}
        <div className="reportes-grid-middle">
          {/* Gráfica de Barras: Ingresos Mensuales */}
          <div className="reporte-card">
            <div className="card-header-flex">
              <h3>Ingresos</h3>
              <span className="filter-tag">Mensuales ▾</span>
            </div>
            <div className="chart-bar-container">
              <div className="bar-wrapper">
                <div className="bar" style={{ height: "45%" }}></div>
                <span>Ene</span>
              </div>
              <div className="bar-wrapper">
                <div className="bar" style={{ height: "60%" }}></div>
                <span>Feb</span>
              </div>
              <div className="bar-wrapper">
                <div className="bar" style={{ height: "90%" }}></div>
                <span>Mar</span>
              </div>
              <div className="bar-wrapper">
                <div className="bar" style={{ height: "75%" }}></div>
                <span>Abr</span>
              </div>
            </div>
          </div>

          {/* Gráfica de Pastel / Distribución de Eventos */}
          <div className="reporte-card">
            <h3>Eventos por tipo</h3>
            <div className="pie-chart-section">
              <div className="pie-mock"></div>
              <div className="pie-legend">
                {eventosPorTipo.map((item) => (
                  <div key={item.tipo} className="legend-item">
                    <span
                      className="dot"
                      style={{ backgroundColor: item.color }}
                    ></span>
                    <span className="legend-label">{item.tipo}</span>
                    <strong className="legend-value">{item.porcentaje}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Fila Inferior: Tendencia de Satisfacción */}
        <div className="reporte-card full-width">
          <h3>⭐ Tendencia de Satisfacción</h3>
          <div className="scatter-chart-container">
            <div className="scatter-point-wrapper" style={{ bottom: "50%" }}>
              <span className="dot-point"></span>
              <span className="month-label">Ene</span>
            </div>
            <div className="scatter-point-wrapper" style={{ bottom: "60%" }}>
              <span className="dot-point"></span>
              <span className="month-label">Feb</span>
            </div>
            <div className="scatter-point-wrapper" style={{ bottom: "75%" }}>
              <span className="dot-point"></span>
              <span className="month-label">Mar</span>
            </div>
            <div className="scatter-point-wrapper" style={{ bottom: "60%" }}>
              <span className="dot-point"></span>
              <span className="month-label">Abr</span>
            </div>
            <div className="scatter-point-wrapper" style={{ bottom: "80%" }}>
              <span className="dot-point"></span>
              <span className="month-label">May</span>
            </div>
            <div className="scatter-point-wrapper" style={{ bottom: "90%" }}>
              <span className="dot-point"></span>
              <span className="month-label">Jun</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
