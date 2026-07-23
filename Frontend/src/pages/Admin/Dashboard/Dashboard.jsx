import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { 
  Users, 
  TrendingUp, 
  BarChart3, 
  Star, 
  Calendar, 
  Phone,
  Inbox
} from "lucide-react";
import "./Dashboard.css";
import Sidebar from "../../../components/Sidebar/Sidebar";

export default function Dashboard() {
  const [activarMenu, setActivarMenu] = useState("dashboard");

  // Estados iniciales en cero y arreglos vacíos (esperando a la BD)
  const [metrics, setMetrics] = useState({
    clientes: 0,
    ingresosAnual: 0,
    ingresosMensual: 0,
    satisfaccion: 0,
    tendenciaClientes: 0,
    tendenciaAnual: 0,
    tendenciaMensual: 0,
    tendenciaSatisfaccion: 0,
  });

  const [proximosEventos, setProximosEventos] = useState([]);
  const [cotizacionesRecientes, setCotizacionesRecientes] = useState([]);
  const [dataIngresos, setDataIngresos] = useState([]);
  const [loading, setLoading] = useState(true);

  // PETICIÓN A LA BASE DE DATOS
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        /* 
          CUANDO TENGAS TU BACKEND LISTO, DESCOMENTA ESTAS LÍNEAS:
          
          const resMetrics = await fetch("http://localhost:5000/api/dashboard/metrics");
          const dataMetrics = await resMetrics.json();

          const resEventos = await fetch("http://localhost:5000/api/dashboard/eventos");
          const dataEventos = await resEventos.json();

          const resCotizaciones = await fetch("http://localhost:5000/api/dashboard/cotizaciones");
          const dataCotizaciones = await resCotizaciones.json();

          const resIngresos = await fetch("http://localhost:5000/api/dashboard/ingresos");
          const dataIngresosBD = await resIngresos.json();

          setMetrics(dataMetrics);
          setProximosEventos(dataEventos);
          setCotizacionesRecientes(dataCotizaciones);
          setDataIngresos(dataIngresosBD);
        */

        // Por ahora, dejamos estados vacíos si aún no conectas el endpoint
        // (O si quieres probar con datos reales, asígna los datos desde tu BD)
        setLoading(false);

      } catch (error) {
        console.error("Error al consultar la base de datos:", error);
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="admin-container">
        <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />
        <div className="dashboard-content loading-state">
          <p>Cargando información desde la base de datos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />

      <div className="dashboard-content">
        <header className="dashboard-header">
          <h1>Panel de Administración</h1>
          <p className="subtitle">
            Bienvenido al centro de control de Barfest Mixology
          </p>
        </header>

        {/* 1. TARJETAS DE MÉTRICAS */}
        <section className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-info">
              <span className="kpi-value">{metrics.clientes}</span>
              <span className="kpi-label">Clientes Registrados</span>
              <span className="kpi-trend positive">
                ↗ {metrics.tendenciaClientes >= 0 ? `+${metrics.tendenciaClientes}%` : `${metrics.tendenciaClientes}%`}
              </span>
            </div>
            <div className="kpi-icon-wrapper">
              <Users size={24} color="#555" />
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-info">
              <span className="kpi-value">
                ${metrics.ingresosAnual ? metrics.ingresosAnual.toLocaleString() : 0}
              </span>
              <span className="kpi-label">Ingresos Anual</span>
              <span className="kpi-trend positive">
                ↗ {metrics.tendenciaAnual >= 0 ? `+${metrics.tendenciaAnual}%` : `${metrics.tendenciaAnual}%`}
              </span>
            </div>
            <div className="kpi-icon-wrapper">
              <TrendingUp size={24} color="#555" />
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-info">
              <span className="kpi-value">
                ${metrics.ingresosMensual ? metrics.ingresosMensual.toLocaleString() : 0}
              </span>
              <span className="kpi-label">Ingresos Mensual</span>
              <span className="kpi-subtext">
                Mes anterior ↗ {metrics.tendenciaMensual >= 0 ? `+${metrics.tendenciaMensual}%` : `${metrics.tendenciaMensual}%`}
              </span>
            </div>
            <div className="kpi-icon-wrapper">
              <BarChart3 size={24} color="#555" />
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-info">
              <span className="kpi-value">{metrics.satisfaccion || 0}</span>
              <span className="kpi-label">Promedio de Satisfacción</span>
              <span className="kpi-trend positive">
                ↗ {metrics.tendenciaSatisfaccion >= 0 ? `+${metrics.tendenciaSatisfaccion}` : metrics.tendenciaSatisfaccion}
              </span>
            </div>
            <div className="kpi-icon-wrapper">
              <Star size={24} color="#555" />
            </div>
          </div>
        </section>

        {/* 2. TABLAS Y LISTAS DINÁMICAS (CON ESTADO VACÍO) */}
        <section className="lists-grid">
          {/* Próximos Eventos */}
          <div className="dashboard-card">
            <div className="card-title-row">
              <h3>Próximos Eventos</h3>
              <Calendar size={20} color="#777" />
            </div>

            <div className="items-container">
              {proximosEventos.length > 0 ? (
                proximosEventos.map((evt) => (
                  <div key={evt.id || evt._id} className={`event-item ${evt.color || 'gray'}`}>
                    <div className="item-details">
                      <h4>{evt.cliente}</h4>
                      <p>
                        {evt.fecha} • {evt.detalle}
                      </p>
                    </div>
                    <span className={`badge badge-${evt.color || 'gray'}`}>
                      {evt.paquete}
                    </span>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <Inbox size={32} color="#aaa" />
                  <p>No hay eventos próximos registrados</p>
                </div>
              )}
            </div>
          </div>

          {/* Cotizaciones Recientes */}
          <div className="dashboard-card">
            <div className="card-title-row">
              <h3>Cotizaciones Recientes</h3>
            </div>

            <div className="items-container">
              {cotizacionesRecientes.length > 0 ? (
                cotizacionesRecientes.map((cot) => (
                  <div
                    key={cot.id || cot._id}
                    className={`quote-item ${cot.estado === "Contratado" ? "light-bg" : "gray-bg"}`}
                  >
                    <div className="quote-info">
                      <h4>{cot.cliente}</h4>
                      <p className="quote-subtext">
                        ${cot.monto ? cot.monto.toLocaleString() : 0} &nbsp;&nbsp; 
                        <Phone size={13} color="#666" style={{ verticalAlign: "-1px" }} /> {cot.telefono}
                      </p>
                    </div>
                    <div className="quote-status-col">
                      <span className="date-tag">{cot.fecha}</span>
                      <span
                        className={`status-badge ${cot.estado === "Contratado" ? "green" : "orange"}`}
                      >
                        {cot.estado}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <Inbox size={32} color="#aaa" />
                  <p>No hay cotizaciones recientes</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 3. GRÁFICA DE INGRESOS */}
        <section className="dashboard-card chart-card">
          <div className="chart-header">
            <h3>Ingresos Mensuales</h3>
          </div>

          <div style={{ width: "100%", height: 300 }}>
            {dataIngresos.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dataIngresos}
                  margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" />
                  <XAxis dataKey="mes" stroke="#666" />
                  <YAxis stroke="#666" />
                  <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                  <Bar dataKey="v2025" fill="#38b6ff" name="2025" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="v2026" fill="#ff3b30" name="2026" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state chart-empty">
                <p>No hay suficiente información histórica de ingresos para graficar.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}