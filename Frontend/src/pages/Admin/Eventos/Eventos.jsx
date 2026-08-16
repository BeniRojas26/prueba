import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Eventos.css";
import Sidebar from "../../../features/Sidebar/Sidebar";
import { API_URL } from "../../../api/config";
import {
  Calendar as CalendarIcon,
  Clock,
  Users,
  MapPin,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2,
  CalendarDays,
  Pencil,
  Eye,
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

const normalizeEvent = (event) => {
  const rawDate =
    event?.fecha_evento ||
    event?.fecha ||
    event?.fechaEvento ||
    event?.created_at ||
    null;

  const fecha =
    typeof rawDate === "string"
      ? rawDate.slice(0, 10)
      : rawDate instanceof Date
        ? rawDate.toISOString().slice(0, 10)
        : null;

  const estadoRaw =
    event?.estado_evento || event?.estado || event?.status || "Próximo";
  const estadoKey = String(estadoRaw).toLowerCase();
  const estado =
    estadoKey === "aprobada" ||
    estadoKey === "aprobado" ||
    estadoKey === "confirmado" ||
    estadoKey === "proximo"
      ? "Próximo"
      : estadoKey === "realizado" ||
          estadoKey === "completado" ||
          estadoKey === "finalizado"
        ? "Realizado"
        : estadoKey === "cancelado" ||
            estadoKey === "rechazada" ||
            estadoKey === "rechazado"
          ? "Cancelado"
          : "Próximo";

  const cliente =
    event?.cliente ||
    [event?.nombre, event?.apellidos].filter(Boolean).join(" ").trim() ||
    `Cliente ${event?.id_cliente ?? event?.id ?? ""}`.trim() ||
    "Cliente";

  const tipo =
    event?.tipo ||
    event?.tipo_evento ||
    event?.nombre_paquete ||
    event?.paquete ||
    "Evento";

  const ubicacion =
    event?.ubicacion ||
    event?.direccion ||
    event?.lugar ||
    "Sin ubicación registrada";

  const personas =
    event?.numero_personas ??
    event?.cantidad_personas ??
    event?.personas ??
    "—";
  const hora = event?.horas_servicio ?? event?.hora ?? "—";

  return {
    ...event,
    fecha,
    cliente,
    tipo,
    ubicacion,
    personas,
    hora,
    estado,
  };
};

const estadoClase = (estado) => {
  return String(estado || "proximo")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
};

export default function Eventos() {
  const navigate = useNavigate();
  const [activarMenu, setActivarMenu] = useState("eventos");
  const [filter, setFilter] = useState("Todos");
  const [eventos, setEventos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedEventMap, setSelectedEventMap] = useState(null);
  const [selectedEventDetail, setSelectedEventDetail] = useState(null);
  const [showConfirmEdit, setShowConfirmEdit] = useState(false);
  const [eventToEdit, setEventToEdit] = useState(null);

  // Estado para la fecha navegable del calendario (Inicializado en el mes actual)
  const [currentDate, setCurrentDate] = useState(new Date());
  // Petición a la base de datos / backend
  useEffect(() => {
    const fetchEventos = async () => {
      try {
        setLoading(true);

        const token = localStorage.getItem("token");

        // Sustituye esta URL por tu endpoint real cuando esté listo (ej. '/api/eventos')
        const response = await fetch(`${API_URL}/eventos`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("No se pudieron obtener los eventos.");
        }

        const data = await response.json();
        const eventosNormalizados = Array.isArray(data)
          ? data.map(normalizeEvent)
          : [];

        setEventos(eventosNormalizados);
      } catch (err) {
        console.warn(
          "API en desarrollo. Inicializando con lista de eventos vacía:",
          err.message,
        );
        setError(err.message);
        setEventos([]); // Mantiene la lista vacía mientras se desarrolla la API
      } finally {
        setLoading(false);
      }
    };

    fetchEventos();
  }, []);

  // Funciones de navegación de meses
  const handlePrevMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1),
    );
  };

  const handleNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1),
    );
  };

  // Cálculos dinámicos del calendario
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonthCount = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const daysInMonth = Array.from({ length: daysInMonthCount }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDayIndex }, (_, i) => i);

  const todayStr = new Date().toISOString().slice(0, 10);

  // Filtrado de la lista inferior
  const eventosFiltrados = eventos.filter((ev) => {
    if (filter === "Todos") return true;
    if (filter === "Proximos") {
      return ev.estado !== "Cancelado" && ev.fecha >= todayStr;
    }
    if (filter === "Realizados") {
      return ev.estado !== "Cancelado" && ev.fecha < todayStr;
    }
    if (filter === "Cancelados") {
      return ev.estado === "Cancelado";
    }
    if (filter === "Creados") {
      return ev.tipo_evento !== null && ev.tipo_evento !== undefined && ev.tipo_evento !== "";
    }
    return true;
  });

  // Cálculo de contadores para las tarjetas KPI
  const proximosCount = eventos.filter((e) => e.estado === "Próximo").length;

  const realizadosCount = eventos.filter(
    (e) => e.estado === "Realizado",
  ).length;

  const canceladosCount = eventos.filter(
    (e) => e.estado === "Cancelado",
  ).length;
  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />

      <div className="dashboard-content">
        <header className="eventos-header">
          <div className="header-titles">
            <h1>Eventos</h1>
            <p className="subtitle">
              {loading
                ? "Cargando calendario y eventos..."
                : "Calendario y gestión de eventos"}
            </p>
          </div>
          <button className="btn-crear-evento" onClick={() => navigate("/admin/eventos/crear")}>
            Crear Evento
          </button>
        </header>

        {/* SECCIÓN SUPERIOR: CALENDARIO Y KPIS */}
        <div className="top-grid">
          {/* CALENDARIO */}
          <div className="calendar-card">
            <div className="calendar-header">
              <div className="month-selector">
                <span>
                  {MESES[month]} {year}
                </span>
              </div>
              <div className="calendar-controls">
                <button className="nav-btn" onClick={handlePrevMonth}>
                  <ChevronLeft size={18} />
                </button>
                <button className="nav-btn" onClick={handleNextMonth}>
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div className="calendar-grid">
              {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((day) => (
                <div key={day} className="day-name">
                  {day}
                </div>
              ))}

              {emptyDays.map((_, i) => (
                <div key={`empty-${i}`} className="empty-day"></div>
              ))}

              {daysInMonth.map((day) => {
                const formattedDate = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const eventosDelDia = eventos.filter(
                  (e) => e.fecha === formattedDate,
                );

                return (
                  <div
                    key={day}
                    className={`calendar-day ${
                      eventosDelDia.length > 0 ? "has-event" : ""
                    }`}
                    onClick={() =>
                      eventosDelDia.length > 0 &&
                      setSelectedEventMap(eventosDelDia)
                    }
                  >
                    <span className="day-number">{day}</span>
                    {eventosDelDia.length > 0 && (
                      <div
                        className={`event-chip badge-${estadoClase(eventosDelDia[0].estado)}`}
                      >
                        {eventosDelDia.length} evento(s)
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* POPOVER CON EL MAPA */}
            {selectedEventMap && (
              <div className="map-popover">
                <button
                  className="close-popover"
                  onClick={() => setSelectedEventMap(null)}
                >
                  <X size={16} />
                </button>

                <h4>Eventos del día</h4>

                <div className="popover-events">
                  {selectedEventMap.map((evento) => (
                    <div key={evento.id_evento} className="popover-event-item">
                      <strong>{evento.cliente}</strong>

                      <p>{evento.tipo}</p>

                      <span>
                        {evento.hora} hrs · {evento.personas} personas
                      </span>

                      <button
                        className="btn-ver-mapa"
                        onClick={() => {
                          setSelectedEventDetail(evento);
                          setSelectedEventMap(null);
                        }}
                      >
                        Ver detalles
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* CARDS KPIS */}
          <div className="kpi-column">
            <div className="kpi-card">
              <div className="kpi-icon icon-green">
                <CalendarIcon size={22} color="#ffffff" />
              </div>
              <div className="kpi-data">
                <h2>{loading ? "-" : proximosCount}</h2>
                <p>Próximos eventos</p>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon icon-yellow">
                <CalendarIcon size={22} color="#ffffff" />
              </div>
              <div className="kpi-data">
                <h2>{loading ? "-" : realizadosCount}</h2>
                <p>Eventos realizados</p>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon icon-red">
                <CalendarIcon size={22} color="#ffffff" />
              </div>
              <div className="kpi-data">
                <h2>{loading ? "-" : canceladosCount}</h2>
                <p>Eventos cancelados</p>
              </div>
            </div>
          </div>
        </div>

        {/* SECCIÓN INFERIOR: LISTA DE EVENTOS */}
        <div className="list-card-admin">
          <div className="list-header-admin">
            <h3>Lista de Eventos</h3>
            <div className="filter-group-admin">
              <span className="year-badge-admin">{year}</span>
              
              <button
                type="button"
                className={`filter-btn-admin filter-todos-admin ${filter === "Todos" ? "active" : ""}`}
                onClick={() => setFilter("Todos")}
              >
                Todos
              </button>

              <button
                type="button"
                className={`filter-btn-admin ${filter === "Proximos" ? "active" : ""}`}
                onClick={() => setFilter("Proximos")}
              >
                Próximos
              </button>

              <button
                type="button"
                className={`filter-btn-admin ${filter === "Realizados" ? "active" : ""}`}
                onClick={() => setFilter("Realizados")}
              >
                Realizados
              </button>

              <button
                type="button"
                className={`filter-btn-admin ${filter === "Cancelados" ? "active" : ""}`}
                onClick={() => setFilter("Cancelados")}
              >
                Cancelados
              </button>

              <button
                type="button"
                className={`filter-btn-admin ${filter === "Creados" ? "active" : ""}`}
                onClick={() => setFilter("Creados")}
              >
                Eventos creados
              </button>
            </div>
          </div>

          {loading ? (
            <div className="state-container">
              <Loader2 className="spinner" size={32} color="#a16207" />
              <p>Cargando información del servidor...</p>
            </div>
          ) : eventosFiltrados.length === 0 ? (
            <div className="state-container">
              <CalendarDays size={40} color="#aaa" />
              <h4>No hay eventos registrados</h4>
              <p>
                Los eventos programados o desde la base de datos aparecerán
                aquí.
              </p>
            </div>
          ) : (
            <div className="event-list-horizontal-admin">
              {eventosFiltrados.map((item) => {
                const esManual = item.tipo_evento !== null && item.tipo_evento !== undefined && item.tipo_evento !== "";
                return (
                  <div key={item._id || item.id || item.id_evento} className="event-card-horizontal-admin">
                    <div className="event-info-section-admin">
                      {/* FILA 1: Nombre + Etiqueta */}
                      <div className="event-title-row-admin">
                        <strong className="event-client-name-admin">{item.cliente}</strong>
                        {esManual && (
                          <span className="manual-badge-admin">Creado manualmente</span>
                        )}
                        <span className={`status-pill-admin pill-${(item.estado || "proximo").toLowerCase()}`}>
                          {item.estado || "Próximo"}
                        </span>
                      </div>

                      {/* FILA 2: Nombre del Paquete */}
                      <p className="event-package-name-admin">
                        {item.nombre_paquete || "Personalizado"}
                      </p>

                      {/* FILA 3: Metadatos con iconos */}
                      <div className="event-meta-row-admin">
                        <span className="meta-item-admin">
                          <CalendarIcon size={14} className="meta-icon-admin" />
                          <span>{item.fecha || "Sin fecha"}</span>
                        </span>
                        <span className="meta-item-admin">
                          <Clock size={14} className="meta-icon-admin" />
                          <span>{item.hora || "—"} hrs</span>
                        </span>
                        <span className="meta-item-admin">
                          <Users size={14} className="meta-icon-admin" />
                          <span>{item.personas || "—"} personas</span>
                        </span>
                        <span className="meta-item-admin">
                          <MapPin size={14} className="meta-icon-admin" />
                          <span>{item.ubicacion || "Sin ubicación"}</span>
                        </span>
                      </div>
                    </div>

                    {/* Extremo Derecho: Acciones */}
                    <div className="event-actions-section-admin">
                      <button
                        type="button"
                        className="action-btn-admin btn-editar-admin"
                        onClick={() => {
                          setEventToEdit(item);
                          setShowConfirmEdit(true);
                        }}
                      >
                        <Pencil size={14} />
                        <span>Editar</span>
                      </button>
                      <button
                        type="button"
                        className="action-btn-admin btn-detalles-admin"
                        onClick={() => setSelectedEventDetail(item)}
                      >
                        <Eye size={14} />
                        <span>Ver Detalles</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* MODAL DE DETALLES DEL EVENTO */}
      {selectedEventDetail && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedEventDetail(null)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detalles del Evento</h2>
              <button
                className="close-btn"
                onClick={() => setSelectedEventDetail(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="modal-section">
                <h3>{selectedEventDetail.cliente}</h3>
                <span
                  className={`status-pill pill-${(selectedEventDetail.estado || "proximo").toLowerCase()}`}
                >
                  {selectedEventDetail.estado || "Próximo"}
                </span>
              </div>

              <p className="modal-subtitle">{selectedEventDetail.tipo}</p>

              <div className="modal-grid">
                <div className="modal-info-item">
                  <CalendarIcon size={18} color="#a16207" />
                  <div>
                    <label>Fecha</label>
                    <p>{selectedEventDetail.fecha}</p>
                  </div>
                </div>

                <div className="modal-info-item">
                  <Clock size={18} color="#a16207" />
                  <div>
                    <label>Hora</label>
                    <p>{selectedEventDetail.hora} hrs</p>
                  </div>
                </div>

                <div className="modal-info-item">
                  <Users size={18} color="#a16207" />
                  <div>
                    <label>Invitados</label>
                    <p>{selectedEventDetail.personas} personas</p>
                  </div>
                </div>

                <div className="modal-info-item">
                  <MapPin size={18} color="#a16207" />
                  <div>
                    <label>Ubicación</label>
                    <p>{selectedEventDetail.ubicacion}</p>
                  </div>
                </div>
              </div>

              <div className="modal-map-container">
                <h4>Ubicación en Mapa</h4>
                {selectedEventDetail.link_maps ? (
                  <a
                    href={selectedEventDetail.link_maps}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="modal-map-link"
                  >
                    <div className="modal-map-marker">
                      <MapPin size={28} className="modal-map-pin" />
                      <div className="modal-map-pulse"></div>
                    </div>
                    <span className="modal-map-text">Ver en Google Maps</span>
                  </a>
                ) : (
                  <div className="no-map-placeholder">Sin mapa registrado</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMACIÓN DE EDICIÓN */}
      {showConfirmEdit && (
        <div className="modal-overlay" style={{ zIndex: 1100 }}>
          <div className="modal-content" style={{ padding: "24px", maxWidth: "400px" }}>
            <h3 style={{ margin: "0 0 12px 0", fontSize: "18px", fontWeight: "700", color: "#333" }}>
              Confirmar Edición
            </h3>
            <p style={{ margin: "0 0 24px 0", fontSize: "14px", color: "#666", lineHeight: "1.5" }}>
              ¿Estás seguro de que deseas editar este evento?
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
              <button
                type="button"
                className="action-btn-admin btn-editar-admin"
                style={{ padding: "8px 16px" }}
                onClick={() => {
                  setShowConfirmEdit(false);
                  setEventToEdit(null);
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="action-btn-admin btn-detalles-admin"
                style={{ padding: "8px 16px", backgroundColor: "#C19A82", color: "#FFF", borderColor: "#C19A82" }}
                onClick={() => {
                  const editId = eventToEdit.id_evento || eventToEdit.id || eventToEdit._id;
                  setShowConfirmEdit(false);
                  setEventToEdit(null);
                  navigate(`/admin/eventos/editar/${editId}`);
                }}
              >
                Sí, editar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

