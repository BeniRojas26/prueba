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
import "./Dashboard.css";
import Sidebar from "../../../components/Sidebar/Sidebar";

export default function Dashboard() {
  const [activarMenu, setActivarMenu] = useState("dashboard");

  // 1. ESTADOS PARA GUARDAR LA INFORMACIÓN DEL BACKEND
  const [metrics, setMetrics] = useState({
    clientes: 0,
    ingresosAnual: 0,
    ingresosMensual: 0,
    satisfaccion: 0,
  });

  const [proximosEventos, setProximosEventos] = useState([]);
  const [cotizacionesRecientes, setCotizacionesRecientes] = useState([]);
  const [dataIngresos, setDataIngresos] = useState([]);
  const [loading, setLoading] = useState(true);

  // 2. PETICIÓN AL BACKEND CUANDO SE CARGA EL COMPONENTE
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Reemplaza estas URLs por tus endpoints reales de backend (Node/Express, Python, etc.)
        // const resMetrics = await fetch('/api/admin/metrics');
        // const dataMetrics = await resMetrics.json();
        // setMetrics(dataMetrics);

        // Simulamos la respuesta del Backend mientras conectas tu API:
        setTimeout(() => {
          setMetrics({
            clientes: 156,
            ingresosAnual: 485200,
            ingresosMensual: 39500,
            satisfaccion: 4.8,
          });

          setProximosEventos([
            {
              id: 1,
              cliente: "María García",
              fecha: "15 Mar 2025",
              detalle: "Boda - 150 personas",
              paquete: "Premium",
              color: "gold",
            },
            {
              id: 2,
              cliente: "Carlos Rodríguez",
              fecha: "18 Mar 2025",
              detalle: "Corporativo - 80 personas",
              paquete: "Medium",
              color: "blue",
            },
            {
              id: 3,
              cliente: "Ana López",
              fecha: "22 Mar 2025",
              detalle: "XV Años - 200 personas",
              paquete: "Premium",
              color: "gold",
            },
            {
              id: 4,
              cliente: "Roberto Sánchez",
              fecha: "25 Mar 2025",
              detalle: "Cumpleaños - 60 personas",
              paquete: "Basic",
              color: "gray",
            },
          ]);

          setCotizacionesRecientes([
            {
              id: 1,
              cliente: "Laura Martínez",
              monto: 45000,
              telefono: "55 8765 4321",
              fecha: "27 Mar 2025",
              estado: "Pendiente",
            },
            {
              id: 2,
              cliente: "Diego Hernández",
              monto: 78500,
              telefono: "55 8765 4321",
              fecha: "30 Mar 2025",
              estado: "Contratado",
            },
            {
              id: 3,
              cliente: "Sofía Ramírez",
              monto: 32000,
              telefono: "55 1234 5678",
              fecha: "4 Abr 2025",
              estado: "Pendiente",
            },
            {
              id: 4,
              cliente: "Andrés Torres",
              monto: 95000,
              telefono: "55 8762 4354",
              fecha: "7 Abr 2025",
              estado: "Contratado",
            },
          ]);

          setDataIngresos([
            { mes: "Ene", v2025: 18000, v2026: 21000 },
            { mes: "Feb", v2025: 22500, v2026: 19000 },
            { mes: "Mar", v2025: 27000, v2026: 26000 },
            { mes: "Abr", v2025: 25000, v2026: 24000 },
            { mes: "May", v2025: 31000, v2026: 33000 },
            { mes: "Jun", v2025: 29500, v2026: 30000 },
            { mes: "Jul", v2025: 36000, v2026: 37000 },
            { mes: "Ago", v2025: 39500, v2026: 35000 },
          ]);

          setLoading(false);
        }, 800);
      } catch (error) {
        console.error("Error al cargar datos del Dashboard:", error);
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">Cargando métricas del sistema...</div>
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

        {/* 1. TARJETAS DE MÉTRICAS / KPIS (Mapeadas con datos del Estado) */}
        <section className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-info">
              <span className="kpi-value">{metrics.clientes}</span>
              <span className="kpi-label">Clientes Registrados</span>
              <span className="kpi-trend positive">↗ +12%</span>
            </div>
            <div className="kpi-icon">👥</div>
          </div>

          <div className="kpi-card">
            <div className="kpi-info">
              <span className="kpi-value">
                ${metrics.ingresosAnual.toLocaleString()}
              </span>
              <span className="kpi-label">Ingresos Anual</span>
              <span className="kpi-trend positive">↗ +23%</span>
            </div>
            <div className="kpi-icon">💰</div>
          </div>

          <div className="kpi-card">
            <div className="kpi-info">
              <span className="kpi-value">
                ${metrics.ingresosMensual.toLocaleString()}
              </span>
              <span className="kpi-label">Ingresos Mensual</span>
              <span className="kpi-subtext">Mes anterior ↗ +9.7%</span>
            </div>
            <div className="kpi-icon"></div>
          </div>

          <div className="kpi-card">
            <div className="kpi-info">
              <span className="kpi-value">{metrics.satisfaccion}</span>
              <span className="kpi-label">Promedio de Satisfacción</span>
              <span className="kpi-trend positive">↗ +0.2</span>
            </div>
            <div className="kpi-icon">⭐</div>
          </div>
        </section>

        {/* 2. TABLAS / LISTAS DINÁMICAS DESDE LA BD */}
        <section className="lists-grid">
          {/* Próximos Eventos */}
          <div className="dashboard-card">
            <div className="card-title-row">
              <h3>Próximos Eventos</h3>
              <button className="icon-btn">📅</button>
            </div>

            <div className="items-container">
              {proximosEventos.map((evt) => (
                <div key={evt.id} className={`event-item ${evt.color}`}>
                  <div className="item-details">
                    <h4>{evt.cliente}</h4>
                    <p>
                      {evt.fecha} • {evt.detalle}
                    </p>
                  </div>
                  <span className={`badge badge-${evt.color}`}>
                    {evt.paquete}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Cotizaciones Recientes */}
          <div className="dashboard-card">
            <div className="card-title-row">
              <h3>Cotizaciones Recientes</h3>
            </div>

            <div className="items-container">
              {cotizacionesRecientes.map((cot) => (
                <div
                  key={cot.id}
                  className={`quote-item ${cot.estado === "Contratado" ? "light-bg" : "gray-bg"}`}
                >
                  <div className="quote-info">
                    <h4>{cot.cliente}</h4>
                    <p>
                      ${cot.monto.toLocaleString()} &nbsp; 📱 {cot.telefono}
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
              ))}
            </div>
          </div>
        </section>

        {/* 3. GRÁFICA PROFESIONAL CON RECHARTS */}
        <section className="dashboard-card chart-card">
          <div className="chart-header">
            <h3>Ingresos Mensuales</h3>
          </div>

          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dataIngresos}
                margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e0e0e0"
                />
                <XAxis dataKey="mes" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                {/* Barras con los colores de BarFest */}
                <Bar
                  dataKey="v2025"
                  fill="#38b6ff"
                  name="2025"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="v2026"
                  fill="#ff3b30"
                  name="2026"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
