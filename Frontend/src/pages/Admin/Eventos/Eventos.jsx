import React, { useState } from "react";
import "./Eventos.css";
import Sidebar from "../../../components/Sidebar/Sidebar";

const EVENTOS_DATA = [
  {
    id: 1,
    cliente: "María García",
    tipo: "Boda - paquete Premium",
    fecha: "2025-03-15",
    dia: 15,
    hora: "19:00",
    personas: 150,
    ubicacion: "Jardín Las Palmas",
    estado: "Próximo",
    mapUrl:
      "https://via.placeholder.com/250x120/e2e8f0/475569?text=Mapa+Ubicacion",
  },
  {
    id: 2,
    cliente: "Carlos Rodríguez",
    tipo: "Corporativo - Paquete Medium",
    fecha: "2025-03-18",
    dia: 18,
    hora: "18:00",
    personas: 80,
    ubicacion: "Hotel Marriott",
    estado: "Próximo",
    mapUrl:
      "https://via.placeholder.com/250x120/e2e8f0/475569?text=Mapa+Ubicacion",
  },
  {
    id: 3,
    cliente: "Ana López",
    tipo: "XV Años - Paquete Premium",
    fecha: "2025-03-22",
    dia: 22,
    hora: "20:00",
    personas: 200,
    ubicacion: "Salón Imperial",
    estado: "Próximo",
    mapUrl:
      "https://via.placeholder.com/250x120/e2e8f0/475569?text=Mapa+Ubicacion",
  },
  {
    id: 4,
    cliente: "Roberto Sánchez",
    tipo: "Cumpleaños - Paquete Básico",
    fecha: "2025-02-28",
    dia: 20, // Día asignado en el calendario
    hora: "17:00",
    personas: 60,
    ubicacion: "Casa Particular",
    estado: "Realizado",
    mapUrl:
      "https://via.placeholder.com/250x120/e2e8f0/475569?text=Mapa+Ubicacion",
  },
];

export default function Eventos() {

  const [activarMenu, setActivarMenu] = useState("eventos");

  const [filter, setFilter] = useState("Todos");
  const [selectedEventMap, setSelectedEventMap] = useState(null);

  // Filtrado de la lista inferior
  const eventosFiltrados = EVENTOS_DATA.filter((ev) => {
    if (filter === "Todos") return true;
    if (filter === "Proximos") return ev.estado === "Próximo";
    if (filter === "Relizados") return ev.estado === "Realizado";
    if (filter === "Cancelados") return ev.estado === "Cancelado";
    return true;
  });

  // Días del mes de Marzo 2025 (31 días, iniciando en Sábado)
  const daysInMonth = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu}/>

      <div className="eventos-container">
        <header className="eventos-header">
          <h1>Eventos</h1>
          <p className="subtitle">Calendario y gestión de eventos</p>
        </header>

        {/* SECCIÓN SUPERIOR: CALENDARIO Y KPIS */}
        <div className="top-grid">
          {/* CALENDARIO */}
          <div className="calendar-card">
            <div className="calendar-header">
              <div className="month-selector">
                <span>Marzo 2025</span> ▾
              </div>
              <div className="calendar-controls">
                <button className="nav-btn">‹</button>
                <button className="nav-btn">›</button>
              </div>
            </div>

            <div className="calendar-grid">
              {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((day) => (
                <div key={day} className="day-name">
                  {day}
                </div>
              ))}

              {/* Espacio en blanco antes del día 1 (Sábado) */}
              <div className="empty-day"></div>
              <div className="empty-day"></div>
              <div className="empty-day"></div>
              <div className="empty-day"></div>
              <div className="empty-day"></div>
              <div className="empty-day"></div>

              {daysInMonth.map((day) => {
                const evento = EVENTOS_DATA.find((e) => e.dia === day);
                return (
                  <div
                    key={day}
                    className={`calendar-day ${evento ? "has-event" : ""}`}
                    onClick={() => evento && setSelectedEventMap(evento)}
                  >
                    <span className="day-number">{day}</span>
                    {evento && (
                      <div
                        className={`event-chip badge-${evento.estado.toLowerCase()}`}
                      >
                        {evento.tipo.split("-")[0]}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* POPOVER CON EL MAPA (Se activa al hacer clic en un evento del calendario) */}
            {selectedEventMap && (
              <div className="map-popover">
                <button
                  className="close-popover"
                  onClick={() => setSelectedEventMap(null)}
                >
                  ✕
                </button>
                <img
                  src={selectedEventMap.mapUrl}
                  alt="Mapa"
                  className="map-img"
                />
                <div className="popover-info">
                  <div>
                    <strong>{selectedEventMap.cliente}</strong>
                    <p>{selectedEventMap.tipo}</p>
                  </div>
                  <button className="btn-ver-mapa">Ver</button>
                </div>
              </div>
            )}
          </div>

          {/* CARDS KPIS */}
          <div className="kpi-column">
            <div className="kpi-card">
              <div className="kpi-icon icon-blue">📅</div>
              <div className="kpi-data">
                <h2>3</h2>
                <p>Próximos eventos</p>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon icon-green">📅</div>
              <div className="kpi-data">
                <h2>2</h2>
                <p>Eventos realizados</p>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon icon-red">📅</div>
              <div className="kpi-data">
                <h2>1</h2>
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
              <span className="year-badge">2025</span>
              {["Todos", "Proximos", "Relizados", "Cancelados"].map((tab) => (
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

          <div className="event-list">
            {eventosFiltrados.map((item) => (
              <div key={item.id} className="event-item">
                <div className="event-main-info">
                  <div className="client-row">
                    <strong>{item.cliente}</strong>
                    <span
                      className={`status-pill pill-${item.estado.toLowerCase()}`}
                    >
                      {item.estado}
                    </span>
                  </div>
                  <p className="event-type">{item.tipo}</p>
                  <div className="event-meta">
                    <span>📅 {item.fecha}</span>
                    <span>⏰ {item.hora}</span>
                    <span>👥 {item.personas}</span>
                    <span>📍 {item.ubicacion}</span>
                  </div>
                </div>
                <button className="btn-detalles">Ver Detalles</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
