import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Eventos.css";
import Sidebar from "../../../features/Sidebar/Sidebar";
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

  // Estado para la fecha navegable del calendario (Inicializado en el mes actual)
  const [currentDate, setCurrentDate] = useState(new Date());
  // Petición a la base de datos / backend
  useEffect(() => {
    const fetchEventos = async () => {
      try {
        setLoading(true);

        const token = localStorage.getItem("token");

        // Sustituye esta URL por tu endpoint real cuando esté listo (ej. '/api/eventos')
        const response = await fetch("http://localhost:4000/eventos", {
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

  // Filtrado de la lista inferior
  const eventosFiltrados = eventos.filter((ev) => {
    if (filter === "Todos") return true;
    if (filter === "Proximos") return ev.estado === "Próximo";
    if (filter === "Realizados") return ev.estado === "Realizado";
    if (filter === "Cancelados") return ev.estado === "Cancelado";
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
        <div className="list-card">
          <div className="list-header">
            <h3>Lista de Eventos</h3>
            <div className="filter-group">
              <span className="year-badge">{year}</span>
              {["Todos", "Proximos", "Realizados", "Cancelados"].map((tab) => (
                <button
                  key={tab}
                  className={`filter-btn ${filter === tab ? "active" : ""}`}
                  onClick={() => setFilter(tab)}
                >
                  {tab}
                </button>
              ))}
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
            <div className="event-list">
              {eventosFiltrados.map((item) => (
                <div key={item._id || item.id} className="event-item">
                  <div className="event-main-info">
                    <div className="client-row">
                      <strong>{item.cliente}</strong>
                      <span
                        className={`status-pill pill-${(item.estado || "proximo").toLowerCase()}`}
                      >
                        {item.estado || "Próximo"}
                      </span>
                    </div>
                    <p className="event-type">{item.tipo}</p>
                    <div className="event-meta">
                      <span>
                        <CalendarIcon size={14} /> {item.fecha}
                      </span>
                      <span>
                        <Clock size={14} /> {item.hora} hrs
                      </span>
                      <span>
                        <Users size={14} /> {item.personas} personas
                      </span>
                      <span>
                        <MapPin size={14} /> {item.ubicacion}
                      </span>
                    </div>
                  </div>
                  <button
                    className="btn-detalles"
                    onClick={() => setSelectedEventDetail(item)}
                  >
                    Ver Detalles
                  </button>
                </div>
              ))}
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
                {selectedEventDetail.mapUrl ? (
                  <img
                    src={selectedEventDetail.mapUrl}
                    alt="Mapa del evento"
                    className="modal-map-img"
                  />
                ) : (
                  <div className="no-map-placeholder">Sin mapa registrado</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

