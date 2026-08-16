import { useEffect, useState } from "react";
import { Calendar, Lock, Star, Send, Clock } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { useClientEvent } from "../hooks/useClientEvent";
import api from "../../../api/axios.js";
import "./Encuesta_pc.css";

const PREGUNTAS = [
  {
    key: "puntualidad",
    texto: "¿Qué te pareció la puntualidad de nuestro equipo?",
  },
  {
    key: "personal",
    texto: "¿Qué te pareció el desempeño de nuestro personal?",
  },
  {
    key: "cocteles",
    texto: "¿Qué te parecieron los cócteles en tu evento?",
  },
  {
    key: "mobiliario",
    texto: "¿Qué te pareció nuestro mobiliario?",
  },
  {
    key: "servicio_general",
    texto: "¿Qué te pareció nuestro servicio en general?",
  },
];

function EncuestaClientContent({
  data,
  loading,
  error,
  reloadDashboard,
}) {
  const [calificaciones, setCalificaciones] = useState({
    puntualidad: 0,
    personal: 0,
    cocteles: 0,
    mobiliario: 0,
    servicio_general: 0,
  });

  const [comentario, setComentario] = useState("");
  const [tiempoRestante, setTiempoRestante] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [enviada, setEnviada] = useState(false);

  const evento = data?.eventoSeleccionado;

  /*
   * ============================================================
   * FECHA DEL EVENTO
   * ============================================================
   */

  const fechaEvento = evento?.fecha_evento
    ? new Date(evento.fecha_evento)
    : null;

  /*
   * ============================================================
   * PERIODO DE ENCUESTA
   *
   * La encuesta:
   *
   * 1. Está cerrada antes del evento.
   * 2. Se abre exactamente cuando llega la fecha/hora del evento.
   * 3. Permanece abierta durante 3 días.
   * 4. Después de esos 3 días se cierra.
   * ============================================================
   */

  const fechaInicioEncuesta = fechaEvento;

  const fechaCierreEncuesta = fechaEvento
    ? new Date(
        fechaEvento.getTime() +
          3 * 24 * 60 * 60 * 1000
      )
    : null;

  /*
   * ============================================================
   * ESTADO DE LA ENCUESTA
   * ============================================================
   */

  const obtenerEstadoEncuesta = () => {
    if (!fechaInicioEncuesta || !fechaCierreEncuesta) {
      return "pendiente";
    }

    const ahora = new Date();

    // Antes de que llegue el contador a cero
    if (ahora < fechaInicioEncuesta) {
      return "pendiente";
    }

    // Desde que el contador llega a cero
    // hasta 3 días después
    if (
      ahora >= fechaInicioEncuesta &&
      ahora < fechaCierreEncuesta
    ) {
      return "abierta";
    }

    // Después de los 3 días
    return "cerrada";
  };

  const [estadoEncuesta, setEstadoEncuesta] = useState(
    obtenerEstadoEncuesta()
  );

  /*
   * ============================================================
   * CONTADOR
   *
   * Antes del evento:
   *   cuenta hasta que llegue a 0.
   *
   * Cuando llega a 0:
   *   cambia automáticamente a "abierta".
   *
   * Durante los 3 días:
   *   cuenta el tiempo restante de la encuesta.
   * ============================================================
   */

  useEffect(() => {
    if (!fechaInicioEncuesta || !fechaCierreEncuesta) {
      setTiempoRestante(0);
      setEstadoEncuesta("pendiente");
      return;
    }

    const actualizar = () => {
      const ahora = new Date();

      let diferencia = 0;

      // CONTADOR PRINCIPAL DEL EVENTO
      if (ahora < fechaInicioEncuesta) {
        diferencia =
          fechaInicioEncuesta.getTime() -
          ahora.getTime();

        setEstadoEncuesta("pendiente");
      }

      // EL CONTADOR LLEGÓ A CERO
      // AQUÍ SE HABILITA LA ENCUESTA
      else if (ahora < fechaCierreEncuesta) {
        diferencia =
          fechaCierreEncuesta.getTime() -
          ahora.getTime();

        setEstadoEncuesta("abierta");
      }

      // TERMINARON LOS 3 DÍAS
      else {
        diferencia = 0;
        setEstadoEncuesta("cerrada");
      }

      setTiempoRestante(diferencia);
    };

    actualizar();

    const intervalo = setInterval(
      actualizar,
      1000
    );

    return () => clearInterval(intervalo);
  }, [evento?.fecha_evento]);

  /*
   * ============================================================
   * FORMATO DEL CONTADOR
   * ============================================================
   */

  const formatearTiempo = (milisegundos) => {
    if (!milisegundos || milisegundos <= 0) {
      return "0 días, 0 horas, 0 minutos, 0 segundos";
    }

    const segundosTotales = Math.floor(
      milisegundos / 1000
    );

    const dias = Math.floor(
      segundosTotales / 86400
    );

    const horas = Math.floor(
      (segundosTotales % 86400) / 3600
    );

    const minutos = Math.floor(
      (segundosTotales % 3600) / 60
    );

    const segundos =
      segundosTotales % 60;

    return `${dias} días, ${horas} horas, ${minutos} minutos, ${segundos} segundos`;
  };

  /*
   * ============================================================
   * CALIFICACIONES
   * ============================================================
   */

  const seleccionarCalificacion = (
    pregunta,
    valor
  ) => {
    setCalificaciones((prev) => ({
      ...prev,
      [pregunta]: valor,
    }));
  };

  const todasCalificadas = PREGUNTAS.every(
    (pregunta) =>
      calificaciones[pregunta.key] > 0
  );

  /*
   * ============================================================
   * ENVIAR ENCUESTA
   * ============================================================
   */

  const handleEnviar = async (e) => {
    e.preventDefault();

    if (!evento?.id_evento) {
      alert("No se encontró el evento.");
      return;
    }

    if (!todasCalificadas) {
      alert(
        "Por favor califica todas las preguntas."
      );
      return;
    }

    if (estadoEncuesta !== "abierta") {
      alert(
        "La encuesta todavía no está disponible."
      );
      return;
    }

    try {
      setEnviando(true);

      /*
       * IMPORTANTE:
       * Tu axios ya tiene baseURL:
       * https://barfest-backend-production.up.railway.app
       *
       * Por eso aquí usamos:
       * /encuestas
       *
       * NO:
       * /api/encuestas
       */

      await api.post("/encuestas", {
        id_evento: evento.id_evento,
        puntualidad:
          calificaciones.puntualidad,
        personal:
          calificaciones.personal,
        cocteles:
          calificaciones.cocteles,
        mobiliario:
          calificaciones.mobiliario,
        servicio_general:
          calificaciones.servicio_general,
        comentario: comentario.trim(),
      });

      setEnviada(true);

      if (reloadDashboard) {
        await reloadDashboard();
      }
    } catch (error) {
      console.error(
        "Error al enviar encuesta:",
        error
      );

      alert(
        error?.response?.data?.mensaje ||
          "No se pudo enviar la encuesta. Intenta nuevamente."
      );
    } finally {
      setEnviando(false);
    }
  };

  /*
   * ============================================================
   * LOADING
   * ============================================================
   */

  if (loading) {
    return (
      <div className="encuesta-loading">
        Cargando información del evento...
      </div>
    );
  }

  /*
   * ============================================================
   * ERROR
   * ============================================================
   */

  if (error) {
    return (
      <div className="encuesta-error">
        <p>
          Error al cargar la información
          del evento.
        </p>

        <button onClick={reloadDashboard}>
          Reintentar
        </button>
      </div>
    );
  }

  /*
   * ============================================================
   * ENCUESTA ENVIADA
   * ============================================================
   */

  if (enviada) {
    return (
      <div className="encuesta-page">

        <header className="page-header">
          <h1>Encuesta de Satisfacción</h1>
          <p>
            TU OPINIÓN NOS AYUDA A MEJORAR
          </p>
        </header>

        <div className="survey-thanks-card">

          <div className="success-icon">
            <Star
              size={32}
              fill="currentColor"
            />
          </div>

          <h2>
            ¡Gracias por tu opinión!
          </h2>

          <p>
            Hemos recibido tu encuesta
            correctamente.
          </p>

          <span>
            Tu opinión nos ayuda a seguir
            mejorando la experiencia BarFest.
          </span>

        </div>
      </div>
    );
  }

  /*
   * ============================================================
   * ENCUESTA PENDIENTE
   * ============================================================
   */

  if (estadoEncuesta === "pendiente") {
    return (
      <div className="encuesta-page">

        <header className="page-header">
          <h1>Encuesta de Satisfacción</h1>

          <p>
            TU OPINIÓN NOS AYUDA A MEJORAR
          </p>
        </header>

        <div className="lock-card card">

          <div className="lock-icon-wrapper">
            <Lock
              size={32}
              className="lock-icon"
            />
          </div>

          <h2>
            La encuesta estará disponible
            después de tu evento
          </h2>

          <p className="lock-text">
            Cuando el contador principal de tu
            Dashboard llegue a cero, podrás
            compartir tu experiencia con nosotros.
          </p>

          {fechaEvento && (
            <>
              <div className="survey-timer">

                <Clock size={20} />

                <div>
                  <strong>
                    Tiempo para habilitar
                    la encuesta
                  </strong>

                  <span>
                    {formatearTiempo(
                      tiempoRestante
                    )}
                  </span>
                </div>

              </div>

              <div className="footer-info">

                <Calendar
                  size={15}
                  className="calendar-icon"
                />

                <span>
                  Tu evento está programado
                  para el{" "}
                  {fechaEvento.toLocaleDateString(
                    "es-MX",
                    {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    }
                  )}
                </span>

              </div>
            </>
          )}

        </div>
      </div>
    );
  }

  /*
   * ============================================================
   * ENCUESTA ABIERTA
   * ============================================================
   */

  if (estadoEncuesta === "abierta") {
    return (
      <div className="encuesta-page">

        <header className="page-header">

          <h1>
            Encuesta de Satisfacción
          </h1>

          <p>
            TU OPINIÓN NOS AYUDA A MEJORAR
          </p>

        </header>

        <div className="survey-container card">

          {/* CONTADOR DE 3 DÍAS */}

          <div className="survey-timer">

            <Clock size={20} />

            <div>

              <strong>
                Tiempo para responder
              </strong>

              <span>
                {formatearTiempo(
                  tiempoRestante
                )}
              </span>

            </div>

          </div>

          <div className="survey-intro">

            <h2>
              Platícanos qué te pareció
            </h2>

            <p>
              Califica cada aspecto de
              nuestro servicio del 1 al 5.
            </p>

          </div>

          <form onSubmit={handleEnviar}>

            <div className="survey-questions">

              {PREGUNTAS.map(
                (pregunta) => (

                  <div
                    key={pregunta.key}
                    className="survey-question"
                  >

                    <h3>
                      {pregunta.texto}
                    </h3>

                    <div className="stars-selector">

                      {[1, 2, 3, 4, 5].map(
                        (estrella) => {

                          const seleccionada =
                            calificaciones[
                              pregunta.key
                            ] >= estrella;

                          return (
                            <button
                              key={estrella}
                              type="button"
                              className={`star-button ${
                                seleccionada
                                  ? "selected"
                                  : ""
                              }`}
                              onClick={() =>
                                seleccionarCalificacion(
                                  pregunta.key,
                                  estrella
                                )
                              }
                              aria-label={`Calificar ${estrella} estrellas`}
                            >

                              <Star
                                size={34}
                                fill={
                                  seleccionada
                                    ? "currentColor"
                                    : "none"
                                }
                              />

                            </button>
                          );
                        }
                      )}

                    </div>

                    <span className="rating-label">

                      {calificaciones[
                        pregunta.key
                      ] === 0
                        ? "Selecciona una calificación"
                        : `${calificaciones[pregunta.key]} de 5 estrellas`}

                    </span>

                  </div>
                )
              )}

            </div>

            {/* COMENTARIO */}

            <div className="survey-comment">

              <label htmlFor="comentario">
                Agregar comentario
              </label>

              <p>
                Cualquier comentario nos ayuda
                a seguir mejorando.
              </p>

              <textarea
                id="comentario"
                value={comentario}
                onChange={(e) =>
                  setComentario(
                    e.target.value
                  )
                }
                placeholder="Cuéntanos tu experiencia..."
                rows={5}
                maxLength={1000}
              />

              <span className="character-count">
                {comentario.length}/1000
              </span>

            </div>

            {/* BOTÓN */}

            <button
              type="submit"
              className="survey-submit"
              disabled={
                enviando ||
                !todasCalificadas
              }
            >

              {enviando ? (
                "Enviando..."
              ) : (
                <>
                  <Send size={18} />
                  Enviar encuesta
                </>
              )}

            </button>

          </form>

        </div>

      </div>
    );
  }

  /*
   * ============================================================
   * ENCUESTA CERRADA
   * ============================================================
   */

  return (
    <div className="encuesta-page">

      <header className="page-header">

        <h1>
          Encuesta de Satisfacción
        </h1>

        <p>
          TU OPINIÓN NOS AYUDA A MEJORAR
        </p>

      </header>

      <div className="lock-card card">

        <div className="lock-icon-wrapper">

          <Lock
            size={32}
            className="lock-icon"
          />

        </div>

        <h2>
          Encuesta cerrada
        </h2>

        <p className="lock-text">
          El periodo de 3 días para responder
          la encuesta ya terminó.
        </p>

        {fechaCierreEncuesta && (
          <div className="footer-info">

            <Calendar
              size={15}
              className="calendar-icon"
            />

            <span>
              La encuesta estuvo disponible
              hasta el{" "}

              {fechaCierreEncuesta.toLocaleDateString(
                "es-MX",
                {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }
              )}
            </span>

          </div>
        )}

      </div>

    </div>
  );
}

/*
 * ============================================================
 * MODO CLIENTE
 * ============================================================
 */

function EncuestaClientWithLocalHook() {
  const {
    data,
    loading,
    error,
    reload,
  } = useClientEvent();

  return (
    <EncuestaClientContent
      data={data}
      loading={loading}
      error={error}
      reloadDashboard={reload}
    />
  );
}

/*
 * ============================================================
 * EXPORT PRINCIPAL
 *
 * Funciona tanto:
 *
 * /cliente/encuesta
 *
 * como:
 *
 * /admin/cliente/:id_cliente/encuesta
 * ============================================================
 */

export default function EncuestaClient() {
  const context = useOutletContext();

  if (
    context &&
    context.dashboardData
  ) {
    return (
      <EncuestaClientContent
        data={context.dashboardData}
        loading={
          context.dashboardLoading
        }
        error={
          context.dashboardError
        }
        reloadDashboard={
          context.reloadDashboard
        }
      />
    );
  }

  return (
    <EncuestaClientWithLocalHook />
  );
}
