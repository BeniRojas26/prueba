import React, { useState } from 'react';
import './Eventos.css';
import Sidebar from '../../../components/Sidebar/Sidebar';
import { Calendar as CalendarIcon, Clock, Users, MapPin, X, ChevronLeft, ChevronRight } from 'lucide-react';

const EVENTOS_DATA = [
  {
    id: 1,
    cliente: 'María García',
    tipo: 'Boda - paquete Premium',
    fecha: '2025-03-15',
    hora: '19:00',
    personas: 150,
    ubicacion: 'Jardín Las Palmas',
    estado: 'Próximo',
    mapUrl: 'https://via.placeholder.com/400x200/e2e8f0/475569?text=Ubicacion+Jard%C3%ADn+Las+Palmas'
  },
  {
    id: 2,
    cliente: 'Carlos Rodríguez',
    tipo: 'Corporativo - Paquete Medium',
    fecha: '2025-03-18',
    hora: '18:00',
    personas: 80,
    ubicacion: 'Hotel Marriott',
    estado: 'Próximo',
    mapUrl: 'https://via.placeholder.com/400x200/e2e8f0/475569?text=Ubicacion+Hotel+Marriott'
  },
  {
    id: 3,
    cliente: 'Ana López',
    tipo: 'XV Años - Paquete Premium',
    fecha: '2025-03-22',
    hora: '20:00',
    personas: 200,
    ubicacion: 'Salón Imperial',
    estado: 'Próximo',
    mapUrl: 'https://via.placeholder.com/400x200/e2e8f0/475569?text=Ubicacion+Sal%C3%B3n+Imperial'
  },
  {
    id: 4,
    cliente: 'Roberto Sánchez',
    tipo: 'Cumpleaños - Paquete Básico',
    fecha: '2025-02-28',
    hora: '17:00',
    personas: 60,
    ubicacion: 'Casa Particular',
    estado: 'Realizado',
    mapUrl: 'https://via.placeholder.com/400x200/e2e8f0/475569?text=Ubicacion+Casa+Particular'
  }
];

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

export default function Eventos() {
  const [activarMenu, setActivarMenu] = useState("eventos");
  const [filter, setFilter] = useState('Todos');
  const [selectedEventMap, setSelectedEventMap] = useState(null);
  const [selectedEventDetail, setSelectedEventDetail] = useState(null);

  // Estado para la fecha navegable del calendario (Inicializado en Marzo 2025)
  const [currentDate, setCurrentDate] = useState(new Date(2025, 2, 1));

  // Funciones de navegación de meses
  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  // Cálculos dinámicos del calendario
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonthCount = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const daysInMonth = Array.from({ length: daysInMonthCount }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDayIndex }, (_, i) => i);

  // Filtrado de la lista inferior
  const eventosFiltrados = EVENTOS_DATA.filter((ev) => {
    if (filter === 'Todos') return true;
    if (filter === 'Proximos') return ev.estado === 'Próximo';
    if (filter === 'Relizados') return ev.estado === 'Realizado';
    if (filter === 'Cancelados') return ev.estado === 'Cancelado';
    return true;
  });

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />

      <div className="dashboard-content">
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
                <span>{MESES[month]} {year}</span>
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
              {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((day) => (
                <div key={day} className="day-name">{day}</div>
              ))}

              {/* Días vacíos del inicio del mes */}
              {emptyDays.map((_, i) => (
                <div key={`empty-${i}`} className="empty-day"></div>
              ))}

              {/* Días con fecha del mes */}
              {daysInMonth.map((day) => {
                const formattedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const evento = EVENTOS_DATA.find((e) => e.fecha === formattedDate);

                return (
                  <div
                    key={day}
                    className={`calendar-day ${evento ? 'has-event' : ''}`}
                    onClick={() => evento && setSelectedEventMap(evento)}
                  >
                    <span className="day-number">{day}</span>
                    {evento && (
                      <div className={`event-chip badge-${(evento.estado || 'proximo').toLowerCase()}`}>
                        {evento.tipo.split('-')[0]}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* POPOVER CON EL MAPA (Al hacer clic en un día del calendario) */}
            {selectedEventMap && (
              <div className="map-popover">
                <button className="close-popover" onClick={() => setSelectedEventMap(null)}>
                  <X size={16} />
                </button>
                <img src={selectedEventMap.mapUrl} alt="Mapa" className="map-img" />
                <div className="popover-info">
                  <div>
                    <strong>{selectedEventMap.cliente}</strong>
                    <p>{selectedEventMap.tipo}</p>
                  </div>
                  <button className="btn-ver-mapa" onClick={() => setSelectedEventDetail(selectedEventMap)}>
                    Ver
                  </button>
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
      <h2>3</h2>
      <p>Próximos eventos</p>
    </div>
  </div>

  <div className="kpi-card">
    <div className="kpi-icon icon-yellow">
      <CalendarIcon size={22} color="#ffffff" />
    </div>
    <div className="kpi-data">
      <h2>2</h2>
      <p>Eventos realizados</p>
    </div>
  </div>

  <div className="kpi-card">
    <div className="kpi-icon icon-red">
      <CalendarIcon size={22} color="#ffffff" />
    </div>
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
              <span className="year-badge">{year}</span>
              {['Todos', 'Proximos', 'Relizados', 'Cancelados'].map((tab) => (
                <button
                  key={tab}
                  className={`filter-btn ${filter === tab ? 'active' : ''}`}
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
                    <span className={`status-pill pill-${item.estado.toLowerCase()}`}>
                      {item.estado}
                    </span>
                  </div>
                  <p className="event-type">{item.tipo}</p>
                  <div className="event-meta">
                    <span><CalendarIcon size={14} /> {item.fecha}</span>
                    <span><Clock size={14} /> {item.hora}</span>
                    <span><Users size={14} /> {item.personas}</span>
                    <span><MapPin size={14} /> {item.ubicacion}</span>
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
        </div>
      </div>

      {/* MODAL DE DETALLES DEL EVENTO */}
      {selectedEventDetail && (
        <div className="modal-overlay" onClick={() => setSelectedEventDetail(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detalles del Evento</h2>
              <button className="close-btn" onClick={() => setSelectedEventDetail(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="modal-section">
                <h3>{selectedEventDetail.cliente}</h3>
                <span className={`status-pill pill-${selectedEventDetail.estado.toLowerCase()}`}>
                  {selectedEventDetail.estado}
                </span>
              </div>

              <p className="modal-subtitle">{selectedEventDetail.tipo}</p>

              <div className="modal-grid">
                <div className="modal-info-item">
                  <CalendarIcon size={18} color="#007bff" />
                  <div>
                    <label>Fecha</label>
                    <p>{selectedEventDetail.fecha}</p>
                  </div>
                </div>

                <div className="modal-info-item">
                  <Clock size={18} color="#007bff" />
                  <div>
                    <label>Hora</label>
                    <p>{selectedEventDetail.hora} hrs</p>
                  </div>
                </div>

                <div className="modal-info-item">
                  <Users size={18} color="#007bff" />
                  <div>
                    <label>Invitados</label>
                    <p>{selectedEventDetail.personas} personas</p>
                  </div>
                </div>

                <div className="modal-info-item">
                  <MapPin size={18} color="#007bff" />
                  <div>
                    <label>Ubicación</label>
                    <p>{selectedEventDetail.ubicacion}</p>
                  </div>
                </div>
              </div>

              <div className="modal-map-container">
                <h4>Ubicación en Mapa</h4>
                <img src={selectedEventDetail.mapUrl} alt="Mapa del evento" className="modal-map-img" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}