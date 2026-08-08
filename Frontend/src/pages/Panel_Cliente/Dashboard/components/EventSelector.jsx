import React, { useState } from 'react';
import { Calendar, ChevronDown, Heart, Sparkles, Pencil } from 'lucide-react';
import './EventSelector.css';

export default function EventSelector({ eventos = [], selectedEventId = null, onSelectEvent }) {
  const [isOpen, setIsOpen] = useState(false);

  // Mapear eventos reales del backend al formato del dropdown
  const formattedEventos = eventos.map((ev, index) => {
    const formattedDate = ev.fecha_evento 
      ? new Date(ev.fecha_evento).toLocaleDateString("es-ES", { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase()
      : "POR DEFINIR";

    return {
      id: ev.id_evento,
      tipo: `EVENTO #${ev.id_evento}`,
      descripcion: `${ev.paquete} • ${ev.ubicacion}`,
      fecha: formattedDate,
      icon: index % 2 === 0 ? <Heart size={16} /> : <Sparkles size={16} />
    };
  });

  const selectedEvent = formattedEventos.find(e => e.id === selectedEventId) || formattedEventos[0];

  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");
  // Estado local para descripciones personalizadas en el dropdown
  const [customDescriptions, setCustomDescriptions] = useState({});

  const toggleDropdown = () => {
    // Si hay un solo evento o ninguno, no permitir abrir el dropdown
    if (eventos.length <= 1) return;
    setIsOpen(!isOpen);
    setEditingId(null);
  };

  const handleSelectEvent = (evento) => {
    if (editingId === null) {
      if (onSelectEvent) {
        onSelectEvent(evento.id);
      }
      setIsOpen(false);
    }
  };

  const handleStartEdit = (e, evento) => {
    e.stopPropagation();
    setEditingId(evento.id);
    setEditValue(customDescriptions[evento.id] || evento.descripcion);
  };

  const handleSaveDescription = (id) => {
    if (editValue.trim() !== "") {
      setCustomDescriptions(prev => ({
        ...prev,
        [id]: editValue.trim()
      }));
    }
    setEditingId(null);
  };

  return (
    <div className="event-selector-container">
      {/* Botón Selector - Si hay 1 solo evento actúa como badge informativo estático */}
      <button 
        className="event-selector-btn" 
        onClick={toggleDropdown}
        style={{ cursor: eventos.length > 1 ? 'pointer' : 'default' }}
      >
        <Calendar size={16} className="btn-icon-left" />
        <span className="btn-text">
          {selectedEvent ? selectedEvent.tipo : "MIS EVENTOS"}
        </span>
        {eventos.length > 1 && (
          <ChevronDown size={16} className={`btn-icon-right ${isOpen ? 'open' : ''}`} />
        )}
      </button>

      {/* Menú Desplegable - Sólo si hay más de 1 evento */}
      {isOpen && eventos.length > 1 && (
        <div className="event-dropdown-menu">
          {formattedEventos.map((evento) => (
            <div 
              key={evento.id} 
              className={`event-dropdown-item ${evento.id === selectedEventId ? 'active-event' : ''}`}
              onClick={() => handleSelectEvent(evento)}
            >
              <div className="event-item-icon-wrapper">
                {evento.icon}
              </div>
              <div className="event-item-info">
                <span className="event-item-title">{evento.tipo}</span>
                {editingId === evento.id ? (
                  <input
                    type="text"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={() => handleSaveDescription(evento.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleSaveDescription(evento.id);
                      } else if (e.key === 'Escape') {
                        setEditingId(null);
                      }
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="event-desc-input"
                    autoFocus
                  />
                ) : (
                  <div className="event-desc-row">
                    <span className="event-item-desc">
                      {customDescriptions[evento.id] || evento.descripcion}
                    </span>
                    <button 
                      className="event-desc-edit-btn"
                      onClick={(e) => handleStartEdit(e, evento)}
                    >
                      <Pencil size={12} />
                    </button>
                  </div>
                )}
              </div>
              <span className="event-item-date">{evento.fecha}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
