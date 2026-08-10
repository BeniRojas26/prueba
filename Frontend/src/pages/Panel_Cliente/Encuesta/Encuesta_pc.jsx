import { Calendar, Lock } from 'lucide-react';
import { useClientEvent } from '../hooks/useClientEvent';
import './Encuesta_pc.css';

export default function EncuestaClient() {
  const { data, loading, error, reload } = useClientEvent();
  if (loading) return <div className="card">Cargando información del evento...</div>;
  if (error) return <div className="card"><p>{error}</p><button onClick={reload}>Reintentar</button></div>;
  const evento = data?.eventoSeleccionado;
  const estadoEvento = evento?.estado_evento || "Pendiente";
  const fechaEvento = evento?.fecha_evento
    ? new Date(evento.fecha_evento).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" })
    : "por definir";

  return (
    <>
      {/* Encabezado */}
      <header className="page-header">
        <h1>Encuesta de Satisfacción</h1>
        <p>TU OPINIÓN NOS AYUDA A MEJORAR</p>
      </header>

      {/* Condicional de pantalla de bloqueo */}
      {estadoEvento.toLowerCase() === "finalizado" ? (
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

