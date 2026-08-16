import { useState, useEffect } from "react";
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
  Inbox,
} from "lucide-react";
import "./Dashboard.css";
import Sidebar from "../../../features/Sidebar/Sidebar";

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
  const añoActual = new Date().getFullYear();

  const [anioSeleccionado, setAnioSeleccionado] = useState(añoActual);
  const [anioComparar, setAnioComparar] = useState(añoActual - 1);
  const [loading, setLoading] = useState(true);
  const [solicitudesCambios, setSolicitudesCambios] = useState([]);

  // PETICIÓN A LA BASE DE DATOS
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await fetch(
          `https://barfest-backend-production.up.railway.app/dashboard?actual=${anioSeleccionado}&comparar=${anioComparar}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await res.json();

        setMetrics(data.metrics);

        setProximosEventos(data.eventos);

        setCotizacionesRecientes(data.cotizaciones);

        setDataIngresos(data.ingresos);

        setLoading(false);

        const resCambios = await fetch(
          "https://barfest-backend-production.up.railway.app/solicitudes-cambio",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (resCambios.ok) {
          const cambios = await resCambios.json();

          setSolicitudesCambios(
            cambios.filter((cambio) => cambio.estado === "pendiente"),
          );
        }
      } catch (error) {
        console.error(error);

        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [anioSeleccionado, anioComparar]);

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
                ↗{" "}
                {metrics.tendenciaClientes >= 0
                  ? `+${metrics.tendenciaClientes}%`
                  : `${metrics.tendenciaClientes}%`}
              </span>
            </div>
            <div className="kpi-icon-wrapper">
              <Users size={24} color="#555" />
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-info">
              <span className="kpi-value">
                $
                {metrics.ingresosAnual
                  ? metrics.ingresosAnual.toLocaleString()
                  : 0}
              </span>
              <span className="kpi-label">Ingresos Anual</span>
              <span className="kpi-trend positive">
                ↗{" "}
                {metrics.tendenciaAnual >= 0
                  ? `+${metrics.tendenciaAnual}%`
                  : `${metrics.tendenciaAnual}%`}
              </span>
            </div>
            <div className="kpi-icon-wrapper">
              <TrendingUp size={24} color="#555" />
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-info">
              <span className="kpi-value">
                $
                {metrics.ingresosMensual
                  ? metrics.ingresosMensual.toLocaleString()
                  : 0}
              </span>
              <span className="kpi-label">Ingresos Mensual</span>
              <span className="kpi-subtext">
                Mes anterior ↗{" "}
                {metrics.tendenciaMensual >= 0
                  ? `+${metrics.tendenciaMensual}%`
                  : `${metrics.tendenciaMensual}%`}
              </span>
            </div>
            <div className="kpi-icon-wrapper">
              <BarChart3 size={24} color="#555" />
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-info">
              <span className="kpi-value">
                {metrics.satisfaccion || 0}/5
              </span>
              <span className="kpi-label">Promedio de Satisfacción</span>
              <span className="kpi-trend positive">
                ↗{" "}
                {metrics.tendenciaSatisfaccion >= 0
                  ? `+${metrics.tendenciaSatisfaccion}`
                  : metrics.tendenciaSatisfaccion}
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
                  <div
                    key={evt.id || evt._id}
                    className={`event-item ${evt.color || "gray"}`}
                  >
                    <div className="item-details">
                      <h4>{evt.cliente}</h4>
                      <p>
                        {evt.fecha} • {evt.detalle}
                      </p>
                    </div>
                    <span className={`badge badge-${evt.color || "gray"}`}>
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
                        ${cot.monto ? cot.monto.toLocaleString() : 0}{" "}
                        &nbsp;&nbsp;
                        <Phone
                          size={13}
                          color="#666"
                          style={{ verticalAlign: "-1px" }}
                        />{" "}
                        {cot.telefono}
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

            <div className="year-selector">
              <select
                value={anioSeleccionado}
                onChange={(e) => setAnioSeleccionado(Number(e.target.value))}
              >
                <option value="2026">2026</option>
                <option value="2025">2025</option>
                <option value="2024">2024</option>
                <option value="2023">2023</option>
              </select>

              <span>vs</span>

              <select
                value={anioComparar}
                onChange={(e) => setAnioComparar(Number(e.target.value))}
              >
                <option value="2025">2025</option>
                <option value="2024">2024</option>
                <option value="2023">2023</option>
                <option value="2022">2022</option>
              </select>
            </div>
          </div>

          {solicitudesCambios.length > 0 && (
            <div className="cambios-notificacion">
              <div>
                <strong>
                  🔔 Tienes {solicitudesCambios.length} solicitud
                  {solicitudesCambios.length > 1 ? "es" : ""} de cambio
                  pendiente
                  {solicitudesCambios.length > 1 ? "s" : ""}
                </strong>

                <p>Un cliente realizó un cambio que necesita revisión.</p>
              </div>

              <button
                onClick={() => {
                  window.location.href = "/admin/solicitudes-cambios";
                }}
              >
                Revisar
              </button>
            </div>
          )}

          <div style={{ width: "100%", height: 300 }}>
            {dataIngresos.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dataIngresos}
                  margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#807f7f"
                  />
                  <XAxis dataKey="mes" stroke="#666" />
                  <YAxis stroke="#666" />
                  <Tooltip
                    formatter={(value) => `$${value.toLocaleString()}`}
                  />
                  <Bar
                    dataKey="comparar"
                    name={anioComparar}
                    fill="#8884d8"
                    radius={[4, 4, 0, 0]}
                  />

                  <Bar
                    dataKey="actual"
                    name={anioSeleccionado}
                    fill="#38b6ff"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state chart-empty">
                <p>
                  No hay suficiente información histórica de ingresos para
                  graficar.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
