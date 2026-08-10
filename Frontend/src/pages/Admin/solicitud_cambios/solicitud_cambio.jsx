import { useEffect, useState } from "react";
import "./solicitud_cambio.css";
import Sidebar from "../../../features/Sidebar/Sidebar";

const formatearDatos = (datos) => {
  if (!datos) return "";

  try {
    const parsed =
      typeof datos === "string"
        ? JSON.parse(datos)
        : datos;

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
      .map(([key, value]) => `${key}: ${value}`)
      .join("\n");
  } catch {
    return datos;
  }
};

export default function SolicitudesCambios() {
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);

  const cargarSolicitudes = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:4000/solicitudes-cambio", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (res.ok) {
        setSolicitudes(data);
      }
    } catch (error) {
      console.error("Error cargando solicitudes:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarSolicitudes();
  }, []);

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
        },
      );

      if (res.ok) {
        cargarSolicitudes();
      }
    } catch (error) {
      console.error("Error cambiando estado:", error);
    }
  };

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

  return (
    <div className="admin-layout">
      <Sidebar />

      <main className="solicitudes-container">
        <div className="solicitudes-header">
          <div>
            <h1>Solicitudes de cambio</h1>
            <p>Revisa los cambios solicitados por los clientes.</p>
          </div>

          <span className="contador">
            {solicitudes.filter((s) => s.estado === "pendiente").length}{" "}
            pendientes
          </span>
        </div>

        {solicitudes.length === 0 ? (
          <div className="solicitudes-vacio">
            <h3>No hay solicitudes</h3>
            <p>No existen solicitudes de cambio registradas.</p>
          </div>
        ) : (
          <div className="solicitudes-lista">
            {solicitudes.map((solicitud) => (
              <div
                className="solicitud-card"
                key={solicitud.id_solicitud_cambio}
              >
                <div className="solicitud-info">
                  <div className="solicitud-titulo">
                    <h3>{solicitud.cliente}</h3>

                    <span className={`estado ${solicitud.estado}`}>
                      {solicitud.estado}
                    </span>
                  </div>

                  <p>
                    <strong>Tipo de cambio:</strong> {solicitud.tipo_cambio}
                  </p>

                  <p>
                    <strong>Evento:</strong>{" "}
                    {new Date(solicitud.fecha_evento).toLocaleDateString(
                      "es-MX",
                    )}
                  </p>

                  <p>
                    <strong>Descripción:</strong> {solicitud.descripcion}
                  </p>

                  {solicitud.datos_anteriores && (
                  <div className="datos-cambio">
                    <strong>Antes:</strong>
                    <pre>{formatearDatos(solicitud.datos_anteriores)}</pre>
                    </div>
                  )}
                  
                  {solicitud.datos_nuevos && (
  <div className="datos-cambio datos-nuevos">
    <strong>Después:</strong>
    <pre>{formatearDatos(solicitud.datos_nuevos)}</pre>
  </div>
)}
                </div>

                {solicitud.estado === "pendiente" && (
                  <div className="solicitud-acciones">
                    <button
                      className="btn-aprobar"
                      onClick={() =>
                        cambiarEstado(solicitud.id_solicitud_cambio, "aprobada")
                      }
                    >
                      ✓ Aprobar
                    </button>

                    <button
                      className="btn-rechazar"
                      onClick={() =>
                        cambiarEstado(
                          solicitud.id_solicitud_cambio,
                          "rechazada",
                        )
                      }
                    >
                      ✕ Rechazar
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
