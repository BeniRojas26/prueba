import React, { useState } from 'react';
import { Calendar, ChevronDown, Heart, Sparkles, Pencil } from 'lucide-react';
import './EventSelector.css';

export default function EventSelector() {
  const [isOpen, setIsOpen] = useState(false);
  
  // TODO: Obtener lista de eventos del cliente desde backend.
  const [eventos, setEventos] = useState([
    {
      id: 1,
      tipo: "BODA",
      descripcion: "Nuestra boda soñada",
      fecha: "24 MAY 2025",
      icon: <Heart size={16} />
    },
    {
      id: 2,
      tipo: "ANIVERSARIO",
      descripcion: "Celebrando juntos",
      fecha: "15 AGO 2025",
      icon: <Sparkles size={16} />
    }
  ]);

  // TODO: Manejar la selección del evento activo.
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Estados para la edición inline de la descripción
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
    // Cancelar cualquier edición activa al cerrar/abrir
    setEditingId(null);
  };

  const handleSelectEvent = (evento) => {
    // Solo seleccionar si no se está editando en este momento
    if (editingId === null) {
      setSelectedEvent(evento);
      setIsOpen(false);
    }
  };

  const handleStartEdit = (e, evento) => {
    e.stopPropagation(); // Evitar la selección del evento y cierre del menú
    setEditingId(evento.id);
    setEditValue(evento.descripcion);
  };

  const handleSaveDescription = (id) => {
    // TODO: Enviar la nueva descripción personalizada al backend para actualizarla.
    if (editValue.trim() !== "") {
      setEventos(prev => prev.map(evt => {
        if (evt.id === id) {
          return { ...evt, descripcion: editValue.trim() };
        }
        return evt;
      }));
    }
    setEditingId(null);
  };

  return (
    <div className="event-selector-container">
      {/* Botón Selector */}
      <button className="event-selector-btn" onClick={toggleDropdown}>
        <Calendar size={16} className="btn-icon-left" />
        <span className="btn-text">
          {selectedEvent ? selectedEvent.tipo : "MIS EVENTOS"}
        </span>
        <ChevronDown size={16} className={`btn-icon-right ${isOpen ? 'open' : ''}`} />
      </button>

      {/* Menú Desplegable */}
      {isOpen && (
        <div className="event-dropdown-menu">
          {eventos.map((evento) => (
            <div 
              key={evento.id} 
              className="event-dropdown-item"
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
                    <span className="event-item-desc">{evento.descripcion}</span>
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
