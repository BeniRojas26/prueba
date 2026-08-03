import React, { useState, useEffect } from "react";
import "./Cotizaciones.css";
import Sidebar from "../../../features/Sidebar/Sidebar";
import {
  FileText,
  Clock,
  CheckCircle,
  DollarSign,
  Search,
  Eye,
  X,
  Gem,
  Calendar,
  Users,
  Check,
  Package,
  Inbox,
} from "lucide-react";

const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

export default function Cotizaciones() {
  const [activarMenu, setActivarMenu] = useState("cotizaciones");

  // ESTADOS DE DATOS REALES DE BD
  const [cotizaciones, setCotizaciones] = useState([]);
  const [loading, setLoading] = useState(true);

  // FILTROS Y CONTROLES DE BÚSQUEDA
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("Todas");
  const [selectedYear, setSelectedYear] = useState("2025");
  const [selectedMonth, setSelectedMonth] = useState("Agosto");

  // MODAL
  const [showModal, setShowModal] = useState(false);
  const [selectedClientModal, setSelectedClientModal] = useState(null);

  // CONSUMO DE API / BD
  useEffect(() => {
    const fetchCotizaciones = async () => {
      try {
        setLoading(true);

        const token = localStorage.getItem("token");

        const res = await fetch("/solicitudes", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        const transformadas = data.map((item) => ({
          id: item.id_solicitud,

          cliente: `${item.nombre} ${item.apellidos}`,

          email: item.correo,

          telefono: item.telefono,

          evento: "Evento",

          fechaEvento: item.fecha_evento,

          personas: item.cantidad_personas,

          paquete: item.nombre_paquete,

          monto: item.total_estimado,

          estado: item.estado || "Pendiente",

          fechaCreada: item.created_at,
        }));

        setCotizaciones(transformadas);
      } catch (error) {
        console.error("Error al obtener cotizaciones:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCotizaciones();
  }, [selectedYear, selectedMonth]);

  // FILTRADO DINÁMICO
  const cotizacionesFiltradas = cotizaciones.filter((item) => {
    const clienteMatch = item.cliente
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    const emailMatch = item.email
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());

    if (searchTerm && !clienteMatch && !emailMatch) return false;

    if (activeTab === "Nuevas") return item.estado === "Pendiente";
    if (activeTab === "Contratados") return item.estado === "Aprobada";
    if (activeTab === "Rechazadas") return item.estado === "Rechazada";

    return true;
  });

  // MÉTRICAS CALCULADAS DINÁMICAMENTE
  const totalCotizaciones = cotizaciones.length;
  const nuevasCount = cotizaciones.filter(
    (c) => c.estado === "Pendiente",
  ).length;
  const contratadosCount = cotizaciones.filter(
    (c) => c.estado === "Aprobada",
  ).length;
  const valorContratadoTotal = cotizaciones
    .filter((c) => c.estado === "Contratado")
    .reduce((sum, item) => sum + Number(item.monto || 0), 0);

  const handleOpenModal = (item) => {
    setSelectedClientModal(item);
    setShowModal(true);
  };

  const aprobarSolicitud = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `/solicitudes/${selectedClientModal.id}/aprobar`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.mensaje || "No se pudo aprobar la solicitud");
      }

      alert(data.mensaje);

      // Actualiza la solicitud en pantalla
      setCotizaciones((prev) =>
        prev.map((item) =>
          item.id === selectedClientModal.id
            ? {
                ...item,
                estado: "Aprobada",
              }
            : item,
        ),
      );

      setShowModal(false);
      setSelectedClientModal(null);
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };
  
  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />

      <div className="dashboard-content">
        <header className="cotizaciones-header">
          <h1>Cotizaciones</h1>
          <p className="subtitle">Gestión de solicitudes de cotización</p>
        </header>

        {/* TARJETAS KPI (METRICAS EN TIEMPO REAL) */}
        <div className="kpis-grid">
          <div className="kpi-card-c">
            <div className="kpi-icon-c icon-brown">
              <FileText size={20} color="#ffffff" />
            </div>
            <div className="kpi-text-c">
              <h2>{totalCotizaciones}</h2>
              <p>Total</p>
            </div>
          </div>

          <div className="kpi-card-c">
            <div className="kpi-icon-c icon-yellow">
              <Clock size={20} color="#ffffff" />
            </div>
            <div className="kpi-text-c">
              <h2>{nuevasCount}</h2>
              <p>Nuevas cotizaciones</p>
            </div>
          </div>

          <div className="kpi-card-c">
            <div className="kpi-icon-c icon-green">
              <CheckCircle size={20} color="#ffffff" />
            </div>
            <div className="kpi-text-c">
              <h2>{contratadosCount}</h2>
              <p>Contratados</p>
            </div>
          </div>

          <div className="kpi-card-c">
            <div className="kpi-icon-c icon-gray">
              <DollarSign size={20} color="#ffffff" />
            </div>
            <div className="kpi-text-c">
              <h2>${valorContratadoTotal.toLocaleString()}</h2>
              <p>Valor contratado</p>
            </div>
          </div>
        </div>

        {/* CONTENEDOR PRINCIPAL */}
        <div className="main-cotizaciones-card">
          <div className="top-filter-bar">
            <h3>Lista de Cotizaciones</h3>

            <div className="filters-right">
              <select
                className="select-dropdown"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
              >
                <option value="2025">2025</option>
                <option value="2026">2026</option>
              </select>

              <select
                className="select-dropdown"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              >
                {MESES.map((mes) => (
                  <option key={mes} value={mes}>
                    {mes}
                  </option>
                ))}
              </select>

              <div className="tabs-group">
                {[
                  { id: "Todas", label: `Todas (${totalCotizaciones})` },
                  { id: "Nuevas", label: `Nuevas (${nuevasCount})` },
                  {
                    id: "Contratados",
                    label: `Contratados (${contratadosCount})`,
                  },
                  { id: "Rechazadas", label: "Rechazadas" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* BUSCADOR CON ÍCONO SVG RECTIFICADO */}
          <div className="search-input-wrapper">
            <Search className="search-icon-c" size={18} color="#94a3b8" />
            <input
              type="text"
              placeholder="Buscar por cliente o email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* RENDERING DE ESTADOS (CARGA / VACÍO / REGISTROS) */}
          {loading ? (
            <div className="empty-state-box">
              <p>Cargando información desde la base de datos...</p>
            </div>
          ) : cotizacionesFiltradas.length === 0 ? (
            <div className="empty-state-box">
              <Inbox size={44} color="#94a3b8" />
              <h4>No hay cotizaciones para mostrar</h4>
              <p>
                Las solicitudes realizadas por clientes aparecerán
                automáticamente aquí.
              </p>
            </div>
          ) : (
            <div className="cotizaciones-list">
              {cotizacionesFiltradas.map((item) => (
                <div
                  key={item.id || item._id}
                  className={`cotizacion-card card-${item.cardStyle || "gold"}`}
                >
                  <div className="card-info-side">
                    <div className="client-header-line">
                      <span className="client-name-title">{item.cliente}</span>

                      <span
                        className={`status-tag tag-${item.estado?.toLowerCase()}`}
                      >
                        {item.estado}
                      </span>

                      {item.paqueteBadge && (
                        <span
                          className={`package-tag pkg-${item.paqueteBadge.toLowerCase()}`}
                        >
                          {item.paqueteBadge}{" "}
                          <Gem size={12} style={{ marginLeft: 4 }} />
                        </span>
                      )}
                    </div>

                    <p className="client-contact">
                      {item.email} | {item.telefono}
                    </p>

                    {/* ÍCONOS SVG EN LUGAR DE EMOJIS */}
                    <div className="event-details-row">
                      <span>
                        <Package size={14} color="#64748b" /> {item.evento}
                      </span>
                      <span>
                        <Calendar size={14} color="#64748b" />{" "}
                        {item.fechaEvento}
                      </span>
                      <span>
                        <Users size={14} color="#64748b" /> {item.personas}{" "}
                        Personas
                      </span>
                      <span>{item.paquete}</span>
                    </div>
                  </div>

                  <div className="card-actions-side">
                    <div className="price-box">
                      <span className="price-amount">
                        ${Number(item.monto || 0).toLocaleString()}
                      </span>
                      <span className="creation-date">
                        Creada: {item.fechaCreada}
                      </span>
                    </div>

                    <div className="buttons-row">
                      <button className="action-circle-btn" title="Ver detalle">
                        <Eye size={16} color="#475569" />
                      </button>

                      {item.estado === "Pendiente" && (
                        <>
                          <button
                            className="btn-crear-cuenta"
                            onClick={() => handleOpenModal(item)}
                          >
                            Aprobar
                          </button>

                          <button className="btn-cancel-red">
                            <X size={16} />
                          </button>
                        </>
                      )}

                      {item.estado === "Aprobada" && (
                        <>
                          <button className="btn-check-green">
                            <Check size={16} />
                          </button>

                          <button className="btn-crear-evento">
                            Crear evento
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* MODAL CREAR CUENTA */}
        {showModal && selectedClientModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header-line">
                <h3>Crear cuenta</h3>
                <button
                  className="close-btn"
                  onClick={() => setShowModal(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="form-group">
                <label>Nombre completo</label>
                <input
                  type="text"
                  defaultValue={selectedClientModal.cliente}
                  readOnly
                />
              </div>

              <div className="form-group">
                <label>Correo electrónico</label>
                <input
                  type="email"
                  defaultValue={selectedClientModal.email}
                  readOnly
                />
              </div>

              <div className="form-group">
                <label>Teléfono</label>
                <input
                  type="text"
                  defaultValue={selectedClientModal.telefono}
                  readOnly
                />
              </div>

              <div className="note-box">
                <p>
                  NOTA: El usuario y la contraseña se generarán automáticamente
                  al crear la cuenta
                </p>
              </div>

              <div className="checkbox-group">
                <label>
                  <input type="checkbox" defaultChecked /> Enviar credenciales
                  por correo electrónico.
                </label>
                <label>
                  <input type="checkbox" /> Preparar para WhatsApp.
                </label>
              </div>

              <div className="modal-actions">
                <button
                  className="btn-modal-cancel"
                  onClick={() => setShowModal(false)}
                >
                  Cancelar
                </button>
                <button
                  className="btn-modal-confirm"
                  onClick={aprobarSolicitud}
                >
                  Crear cuenta
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
