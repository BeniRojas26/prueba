import { useState } from 'react';
import { Calendar, Lock, Star } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { useClientEvent } from '../hooks/useClientEvent';
import api from '../../../api/axios';
import './Encuesta_pc.css';

function EncuestaForm({ evento, reloadDashboard }) {
  const [calificacion, setCalificacion] = useState(0);
  const [hoverCalificacion, setHoverCalificacion] = useState(0);
  const [comentario, setComentario] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!evento || !evento.id_evento) {
      setSubmitError("No se encontró información del evento.");
      return;
    }
    if (calificacion < 1 || calificacion > 5) {
      setSubmitError("Por favor selecciona una calificación entre 1 y 5 estrellas.");
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError("");
      
      const response = await api.post("/api/encuestas", {
        id_evento: evento.id_evento,
        calificacion,
        comentario
      });

      if (response.status === 201 || response.status === 200) {
        setSuccess(true);
        if (reloadDashboard) {
          await reloadDashboard();
        }
      } else {
        throw new Error(response.data?.mensaje || "Error al enviar la encuesta");
      }
    } catch (err) {
      console.error("[handleSubmit] Error:", err);
      setSubmitError(err.response?.data?.mensaje || err.message || "Ocurrió un error al enviar la encuesta. Inténtalo de nuevo.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="survey-thanks-card">
        <h2>¡Gracias por tu opinión!</h2>
        <p>Valoramos mucho tus comentarios y nos ayudan a ofrecer una experiencia cada vez mejor.</p>
      </div>
    );
  }

  return (
    <div className="survey-container card">
      <h2 className="survey-card-title">Encuesta de Satisfacción</h2>
      <p className="survey-card-subtitle">Tu opinión es muy valiosa para nosotros</p>
      
      {submitError && <div className="survey-error-alert">{submitError}</div>}

      <form onSubmit={handleSubmit} style={{ width: "100%" }}>
        <div className="survey-question-group">
          <label className="survey-label">¿Cómo calificarías tu experiencia general con BarFest?</label>
          <div className="survey-stars-row">
            {[1, 2, 3, 4, 5].map((star) => {
              const isFilled = star <= (hoverCalificacion || calificacion);
              return (
                <button
                  key={star}
                  type="button"
                  className="survey-star-btn"
                  onClick={() => setCalificacion(star)}
                  onMouseEnter={() => setHoverCalificacion(star)}
                  onMouseLeave={() => setHoverCalificacion(0)}
                >
                  <Star
                    size={32}
                    fill={isFilled ? "#FAF6F0" : "none"}
                    stroke={isFilled ? "#FAF6F0" : "#C19A82"}
                    style={isFilled ? { fill: "#f59e0b", stroke: "#f59e0b" } : undefined}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="survey-question-group">
          <label className="survey-label">Déjanos tus comentarios o sugerencias (opcional):</label>
          <textarea
            className="survey-textarea"
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            placeholder="Escribe aquí tu opinión..."
          />
        </div>

        <button
          type="submit"
          className="survey-submit-btn"
          disabled={submitting || calificacion === 0}
        >
          {submitting ? "Enviando..." : "Enviar Encuesta"}
        </button>
      </form>
    </div>
  );
}

function EncuestaClientContent({ data, loading, error, reloadDashboard }) {
  if (loading) return <div className="card">Cargando información del evento...</div>;
  if (error) return <div className="card"><p>{error}</p></div>;

  const eventSummaryState = data?.eventSummaryState;
  const evento = data?.eventoSeleccionado;
  const estadoEncuesta = eventSummaryState?.encuesta || "pending";
  const fechaEvento = evento?.fecha_evento
    ? new Date(evento.fecha_evento).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" })
    : "por definir";

  // Renderizado condicional según el estado real del Backend
  if (estadoEncuesta === "completed") {
    return (
      <>
        <header className="page-header">
          <h1>Encuesta de Satisfacción</h1>
          <p>TU OPINIÓN NOS AYUDA A MEJORAR</p>
        </header>
        <div className="survey-thanks-card">
          <h2>¡Gracias por tu opinión!</h2>
          <p>Esta encuesta ya ha sido respondida para tu evento.</p>
        </div>
      </>
    );
  }

  if (estadoEncuesta === "current") {
    return (
      <>
        <header className="page-header">
          <h1>Encuesta de Satisfacción</h1>
          <p>TU OPINIÓN NOS AYUDA A MEJORAR</p>
        </header>
        <EncuestaForm evento={evento} reloadDashboard={reloadDashboard} />
      </>
    );
  }

  // Estado "pending" o bloqueo por defecto
  return (
    <>
      <header className="page-header">
        <h1>Encuesta de Satisfacción</h1>
        <p>TU OPINIÓN NOS AYUDA A MEJORAR</p>
      </header>
      <div className="lock-card card">
        <div className="lock-icon-wrapper">
          <Lock size={32} className="lock-icon" />
        </div>
        <h2>Encuesta no disponible</h2>
        <p className="lock-text">
          La encuesta de satisfacción estará disponible una vez que tu evento haya sido realizado y el administrador la haya habilitado.
        </p>
        {evento && (
          <div className="footer-info">
            <Calendar size={15} className="calendar-icon" />
            <span>Tu evento está programado para el {fechaEvento}</span>
          </div>
        )}
      </div>
    </>
  );
}

function EncuestaClientWithLocalHook() {
  const { data, loading, error } = useClientEvent();
  return <EncuestaClientContent data={data} loading={loading} error={error} reloadDashboard={null} />;
}

export default function EncuestaClient() {
  const context = useOutletContext();
  if (context && context.dashboardData) {
    return (
      <EncuestaClientContent
        data={context.dashboardData}
        loading={context.dashboardLoading}
        error={context.dashboardError}
        reloadDashboard={context.reloadDashboard}
      />
    );
  }
  return <EncuestaClientWithLocalHook />;
}
