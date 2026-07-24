import React, { useState, useEffect } from "react";
import "./Reportes.css";
import Sidebar from "../../../components/Sidebar/Sidebar";

// Componentes de iconos SVG limpios
const UsersIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1e242d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
    <circle cx="9" cy="7" r="4"></circle>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
  </svg>
);

const CalendarIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1e242d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="16" y1="2" x2="16" y2="6"></line>
    <line x1="8" y1="2" x2="8" y2="6"></line>
    <line x1="3" y1="10" x2="21" y2="10"></line>
  </svg>
);

const DollarIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1e242d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="1" x2="12" y2="23"></line>
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
  </svg>
);

const FileTextIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1e242d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
    <polyline points="14 2 14 8 20 8"></polyline>
    <line x1="16" y1="13" x2="8" y2="13"></line>
    <line x1="16" y1="17" x2="8" y2="17"></line>
    <polyline points="10 9 9 9 8 9"></polyline>
  </svg>
);

const StarIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1e242d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
  </svg>
);

export default function Reportes() {
  const [activarMenu, setActivarMenu] = useState("reportes");

  // Estado que almacenará la información proveniente de la Base de Datos
  const [datosReportes, setDatosReportes] = useState({
    clientes: 0,
    eventosRealizados: 0,
    ingresosTotales: 0,
    cotizaciones: 0,
    satisfaccionPromedio: 0,
    ingresosMensuales: [], // Formato esperado: [{ mes: 'Ene', monto: 1000 }, ...]
    eventosPorTipo: [],     // Formato esperado: [{ tipo: 'Bodas', porcentaje: '35%', color: '#c88d7c' }, ...]
    tendenciaSatisfaccion: [] // Formato esperado: [{ mes: 'Ene', nivel: 50 }, ...]
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const obtenerDatosReportes = async () => {
      setLoading(true);
      try {
        // Aquí realizarás la petición HTTP a tu Backend / Base de Datos
        // const res = await fetch('/api/reportes');
        // const data = await res.json();
        // setDatosReportes(data);
        
        // Por el momento permanece vacío
      } catch (error) {
        console.error("Error al cargar los datos de reportes:", error);
      } finally {
        setLoading(false);
      }
    };

    obtenerDatosReportes();
  }, []);

  // Estructura dinámica para las tarjetas KPI superiores
  const kpis = [
    {
      id: 1,
      icon: <UsersIcon />,
      valor: datosReportes.clientes,
      titulo: "Clientes",
      cambio: "0%",
      positivo: true,
    },
    {
      id: 2,
      icon: <CalendarIcon />,
      valor: datosReportes.eventosRealizados,
      titulo: "Eventos realizados",
      cambio: "0%",
      positivo: true,
    },
    {
      id: 3,
      icon: <DollarIcon />,
      valor: `$${datosReportes.ingresosTotales.toLocaleString()}`,
      titulo: "Ingresos totales",
      cambio: "0%",
      positivo: true,
    },
    {
      id: 4,
      icon: <FileTextIcon />,
      valor: datosReportes.cotizaciones,
      titulo: "Cotizaciones",
      cambio: "0%",
      positivo: true,
    },
    {
      id: 5,
      icon: <StarIcon />,
      valor: datosReportes.satisfaccionPromedio.toFixed(1),
      titulo: "Satisfacción",
      cambio: "0.0",
      positivo: true,
    },
  ];

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />

      <div className="reportes-container">
        {/* Encabezado */}
        <header className="reportes-header">
          <h1>Reportes</h1>
          <p className="subtitle">Estadísticas y métricas del negocio</p>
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

            {datosReportes.ingresosMensuales.length === 0 ? (
              <div className="no-data-chart">No hay datos de ingresos registrados.</div>
            ) : (
              <div className="chart-bar-container">
                {datosReportes.ingresosMensuales.map((item, index) => (
                  <div key={index} className="bar-wrapper">
                    <div className="bar" style={{ height: `${item.monto}%` }}></div>
                    <span>{item.mes}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Gráfica de Pastel / Distribución de Eventos */}
          <div className="reporte-card">
            <h3>Eventos por tipo</h3>
            {datosReportes.eventosPorTipo.length === 0 ? (
              <div className="no-data-chart">No hay datos de eventos registrados.</div>
            ) : (
              <div className="pie-chart-section">
                <div className="pie-mock"></div>
                <div className="pie-legend">
                  {datosReportes.eventosPorTipo.map((item) => (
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
            )}
          </div>
        </div>

        {/* Fila Inferior: Tendencia de Satisfacción */}
        <div className="reporte-card full-width">
          <div className="card-header-with-icon">
            <StarIcon />
            <h3>Tendencia de Satisfacción</h3>
          </div>

          {datosReportes.tendenciaSatisfaccion.length === 0 ? (
            <div className="no-data-chart">No hay registros de satisfacción aún.</div>
          ) : (
            <div className="scatter-chart-container">
              {datosReportes.tendenciaSatisfaccion.map((item, index) => (
                <div
                  key={index}
                  className="scatter-point-wrapper"
                  style={{ bottom: `${item.nivel}%` }}
                >
                  <span className="dot-point"></span>
                  <span className="month-label">{item.mes}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}