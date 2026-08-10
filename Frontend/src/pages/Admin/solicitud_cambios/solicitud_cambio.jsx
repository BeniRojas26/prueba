import { useEffect, useState } from "react";
import "./solicitud_cambio.css";
import Sidebar from "../../../features/Sidebar/Sidebar";

const formatearDatos = (datos) => {
  if (!datos) return "";

  try {
    const parsed = typeof datos === "string" ? JSON.parse(datos) : datos;

    if (Array.isArray(parsed)) {
      return parsed
        .map((item) => {
          let texto = item.nombre || "Cóctel";

          if (item.sabor) {
            texto += ` — Sabor: ${item.sabor}`;
          }

          if (item.esAdicional) {
            texto += ` — Adicional: $${item.precioAdicional || 0}`;
          }

          return texto;
        })
        .join("\n");
    }

    return Object.entries(parsed)
      .map(([key, value]) => {
        if (typeof value === "object" && value !== null) {
          return `${key}: ${JSON.stringify(value)}`;
        }

        return `${key}: ${value}`;
      })
      .join("\n");
  } catch {
    return datos;
  }
};

export default function SolicitudesCambios() {
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);

  // ==========================================
  // CARGAR SOLICITUDES
  // ==========================================
  const normalizarEstado = (estado) => {
  return String(estado || "")
    .trim()
    .toLowerCase();
};

  const cargarSolicitudes = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const res = await fetch(
        "http://localhost:4000/solicitudes-cambio",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data?.mensaje || "No se pudieron cargar las solicitudes."
        );
      }

      setSolicitudes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error cargando solicitudes:", error);
      setSolicitudes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarSolicitudes();
  }, []);

  // ==========================================
  // CAMBIAR ESTADO
  // ==========================================

  const cambiarEstado = async (id, estado) => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `http://localhost:4000/solicitudes-cambio/${id}/estado`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ estado }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data?.mensaje || "No se pudo cambiar el estado."
        );
      }

      // Actualizar solamente la solicitud modificada
      setSolicitudes((prev) =>
        prev.map((solicitud) =>
          solicitud.id_solicitud_cambio === id
            ? {
                ...solicitud,
                estado,
              }
            : solicitud
        )
      );
    } catch (error) {
      console.error("Error cambiando estado:", error);

      alert(
        error.message ||
          "No se pudo actualizar el estado de la solicitud."
      );
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="admin-layout">
        <Sidebar />

        <main className="solicitudes-container">
          <h1>Solicitudes de cambio</h1>
          <p>Cargando solicitudes...</p>
        </main>
      </div>
    );
  }

  // ==========================================
  // RENDER
  // ==========================================

  const pendientes = solicitudes.filter(
  (solicitud) => normalizarEstado(solicitud.estado) === "pendiente"
).length;

  return (
    <div className="admin-layout">
      <Sidebar />

      <main className="solicitudes-container">
        {/* =====================================
            ENCABEZADO
        ===================================== */}

        <div className="solicitudes-header">
          <div>
            <h1>Solicitudes de cambio</h1>

            <p>
              Revisa los cambios solicitados por los clientes.
            </p>
          </div>

          <span className="contador">
            {pendientes} pendientes
          </span>
        </div>

        {/* =====================================
            SIN SOLICITUDES
        ===================================== */}

        {solicitudes.length === 0 ? (
          <div className="solicitudes-vacio">
            <h3>No hay solicitudes</h3>

            <p>
              No existen solicitudes de cambio registradas.
            </p>
          </div>
        ) : (
          /* =====================================
             LISTA
          ===================================== */

          <div className="solicitudes-lista">
            {solicitudes.map((solicitud) => (
              <div
                className="solicitud-card"
                key={solicitud.id_solicitud_cambio}
              >
                <div className="solicitud-info">
                  {/* TÍTULO */}

                  <div className="solicitud-titulo">
                    <h3>
                      {solicitud.cliente || "Cliente"}
                    </h3>

                    <span
                      className={`estado ${solicitud.estado}`}
                    >
                      {solicitud.estado}
                    </span>
                  </div>

                  {/* TIPO */}

                  <p>
                    <strong>Tipo de cambio:</strong>{" "}
                    {solicitud.tipo_cambio || "No especificado"}
                  </p>

                  {/* EVENTO */}

                  <p>
                    <strong>Evento:</strong>{" "}
                    {solicitud.fecha_evento
                      ? new Date(
                          solicitud.fecha_evento
                        ).toLocaleDateString("es-MX")
                      : "No especificada"}
                  </p>

                  {/* DESCRIPCIÓN */}

                  <p>
                    <strong>Descripción:</strong>{" "}
                    {solicitud.descripcion ||
                      "Sin descripción"}
                  </p>

                  {/* DATOS ANTERIORES */}

                  {solicitud.datos_anteriores && (
                    <div className="datos-cambio">
                      <strong>Antes:</strong>

                      <pre>
                        {formatearDatos(
                          solicitud.datos_anteriores
                        )}
                      </pre>
                    </div>
                  )}

                  {/* DATOS NUEVOS */}

                  {solicitud.datos_nuevos && (
                    <div className="datos-cambio datos-nuevos">
                      <strong>Después:</strong>

                      <pre>
                        {formatearDatos(
                          solicitud.datos_nuevos
                        )}
                      </pre>
                    </div>
                  )}

                  {/* ACCIONES */}

                  {normalizarEstado(solicitud.estado) === "pendiente" && (
                    <div className="solicitud-acciones">
                      <button
                        type="button"
                        className="btn-aprobar"
                        onClick={() =>
                          cambiarEstado(
                            solicitud.id_solicitud_cambio,
                            "aprobada"
                          )
                        }
                      >
                        ✓ Aprobar
                      </button>

                      <button
                        type="button"
                        className="btn-rechazar"
                        onClick={() =>
                          cambiarEstado(
                            solicitud.id_solicitud_cambio,
                            "rechazada"
                          )
                        }
                      >
                        ✕ Rechazar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
