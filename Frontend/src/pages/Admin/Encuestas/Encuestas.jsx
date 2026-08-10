import { useState, useEffect } from "react";
import "./Encuestas.css";
import Sidebar from "../../../features/Sidebar/Sidebar";
import api from "../../../api/axios.js";

// Componentes de iconos SVG
const MessageIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1e242d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
  </svg>
);

const StarIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1e242d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
  </svg>
);

const TrendingIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1e242d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
    <polyline points="17 6 23 6 23 12"></polyline>
  </svg>
);

const StarFilled = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" strokeWidth="1">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
  </svg>
);

const TrashIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
  </svg>
);

export default function Encuestas() {
  const [activarMenu, setActivarMenu] = useState("encuestas");
  const [encuestas, setEncuestas] = useState([]);
  const [loading, setLoading] = useState(true);

  // Cargar encuestas desde el backend
  const obtenerEncuestas = async () => {
    try {
      const response = await api.get("/api/encuestas");
      const data = Array.isArray(response.data) ? response.data : [];
      setEncuestas(data);
    } catch (error) {
      console.error("Error al cargar encuestas:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    obtenerEncuestas();
  }, []);

  // Eliminar encuesta conectando con el backend
  const handleDelete = async (id) => {
  if (!window.confirm("¿Estás seguro de que deseas eliminar esta encuesta?")) {
    return;
  }

  try {
    await api.delete(`/api/encuestas/${id}`);

    setEncuestas((prev) =>
      prev.filter((item) => item.id_encuesta !== id)
    );
  } catch (error) {
    console.error("Error al eliminar la encuesta:", error);
    alert("No se pudo eliminar la encuesta.");
  }
};hay

  // Cálculos dinámicos
  const totalRespuestas = encuestas.length;
  const promedioCalificacion = totalRespuestas > 0
  ? (
      encuestas.reduce((acc, curr) => {
        return (
          acc +
          Number(curr.puntualidad || 0) +
          Number(curr.personal || 0) +
          Number(curr.cocteles || 0) +
          Number(curr.mobiliario || 0) +
          Number(curr.servicio_general || 0)
        );
      }, 0) / (totalRespuestas * 5)
    ).toFixed(1)
  : "0.0";

  const porcentaje5Estrellas = totalRespuestas > 0
  ? `${Math.round(
      (encuestas.filter(
        (e) => Number(e.servicio_general) === 5
      ).length / totalRespuestas) * 100
    )}%`
  : "0%";

  // Conteo dinámico por estrella
  const calificaciones = [5, 4, 3, 2, 1].map((numEstrellas) => {
  const cantidad = encuestas.filter(
    (e) => Number(e.servicio_general) === numEstrellas
  ).length;

  const porcentaje =
    totalRespuestas > 0
      ? `${(cantidad / totalRespuestas) * 100}%`
      : "0%";

  return {
    estrellas: numEstrellas,
    cantidad,
    porcentaje,
  };
});

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />
      <div className="encuestas-container">
        {/* Encabezado */}
        <header className="encuestas-header">
          <h1>Encuestas de satisfacción</h1>
          <p className="subtitle">Análisis de retroalimentación de clientes</p>
        </header>

        {/* Tarjetas Superiores de Métricas */}
        <div className="encuestas-kpis">
          <div className="kpi-card-enc">
            <div className="kpi-icon-wrapper">
              <MessageIcon />
            </div>
            <div className="kpi-content-enc">
              <h2>{totalRespuestas}</h2>
              <p>Total de respuestas</p>
            </div>
          </div>

          <div className="kpi-card-enc">
            <div className="kpi-icon-wrapper">
              <StarIcon />
            </div>
            <div className="kpi-content-enc">
              <h2>{promedioCalificacion}</h2>
              <p>Calificación promedio</p>
            </div>
          </div>

          <div className="kpi-card-enc">
            <div className="kpi-icon-wrapper">
              <TrendingIcon />
            </div>
            <div className="kpi-content-enc">
              <h2>{porcentaje5Estrellas}</h2>
              <p>5 estrellas</p>
            </div>
          </div>
        </div>

        {/* Sección Inferior: Distribución y Comentarios */}
        <div className="encuestas-grid">
          {/* Distribución de Calificaciones */}
          <div className="card-panel">
            <h3>Distribución de Calificaciones</h3>
            <div className="ratings-list">
              {calificaciones.map((item) => (
                <div key={item.estrella} className="rating-row">
                  <div className="star-label-box">
                    <span>{item.calificacion}</span>
                    <StarFilled />
                  </div>
                  <div className="progress-bar-bg">
                    <div
                      className="progress-bar-fill"
                      style={{ width: item.porcentaje }}
                    ></div>
                  </div>
                  <span className="count-label">{item.cantidad}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Comentarios Recientes */}
          <div className="card-panel">
            <h3>Comentarios Recientes</h3>
            <div className="comments-list">
              {loading ? (
                <p className="no-data-text">Cargando encuestas...</p>
              ) : encuestas.length === 0 ? (
                <p className="no-data-text">No hay encuestas registradas aún.</p>
              ) : (
                encuestas.map((item) => (
                  <div key={item.id_encuesta} className="comment-card" style={{ position: "relative" }}>
                    <div className="encuesta-detalles">
  <p>⭐ Puntualidad: {item.puntualidad}/5</p>
  <p>⭐ Personal: {item.personal}/5</p>
  <p>⭐ Cócteles: {item.cocteles}/5</p>
  <p>⭐ Mobiliario: {item.mobiliario}/5</p>
  <p>⭐ Servicio general: {item.servicio_general}/5</p>
</div>
                    <button 
                      onClick={() => handleDelete(item.id_encuesta)}
                      style={{
                        position: "absolute",
                        top: "15px",
                        right: "15px",
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        padding: "4px"
                      }}
                      title="Eliminar encuesta"
                    >
                      <TrashIcon />
                    </button>

                    <div className="comment-header">
                      <strong>{item.nombre || "Cliente Anónimo"}</strong>
                      <div className="stars-row">
                        {[...Array(Math.round(Number(item.calificacion) || 0))].map((_, i) => (
  <StarFilled key={i} />
))}
                      </div>
                    </div>
                    <p className="comment-text">"{item.comentario}"</p>
                    <span className="comment-date">
{item.fecha_encuesta
  ? new Date(item.fecha_encuesta).toLocaleDateString()
  : ""}                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
