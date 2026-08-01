import React from 'react';
import { Calendar, Lock } from 'lucide-react';
import './Encuesta_pc.css';

export default function EncuestaClient() {
  // TODO: Obtener estadoEvento y fecha_evento desde GET /eventos/mi-evento
  const estadoEvento = "Confirmado";
  const fechaEvento = "15 de Marzo, 2025";

  return (
    <>
      {/* Encabezado */}
      <header className="page-header">
        <h1>Encuesta de Satisfacción</h1>
        <p>TU OPINIÓN NOS AYUDA A MEJORAR</p>
      </header>

      {/* Condicional de pantalla de bloqueo */}
      {estadoEvento === "Finalizado" ? (
        <div className="survey-container card">
          {/* Futura implementación de la encuesta */}
          <h2>Encuesta disponible</h2>
          <p>Las preguntas de satisfacción estarán disponibles aquí una vez implementadas.</p>
        </div>
      ) : (
        <div className="lock-card card">
          <div className="lock-icon-wrapper">
            <Lock size={32} className="lock-icon" />
          </div>
          
          <h2>Encuesta no disponible</h2>
          
          <p className="lock-text">
            La encuesta de satisfacción estará disponible una vez que tu evento haya sido realizado.
          </p>
          
          <div className="footer-info">
            <Calendar size={15} className="calendar-icon" />
            <span>Tu evento está programado para el {fechaEvento}</span>
          </div>
        </div>
      )}
    </>
  );
}
