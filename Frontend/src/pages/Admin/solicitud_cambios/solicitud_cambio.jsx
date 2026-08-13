import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Eye, 
  Pencil, 
  X, 
  MapPin, 
  Loader2, 
  Calendar, 
  Phone, 
  Mail, 
  User, 
  Users, 
  Clock, 
  Tag, 
  Sparkles, 
  FileText 
} from "lucide-react";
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
  const navigate = useNavigate();
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Estados para el modal de detalles y evento completo
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedRequestEvent, setSelectedRequestEvent] = useState(null);
  const [loadingEvent, setLoadingEvent] = useState(false);
  const [errorEvent, setErrorEvent] = useState(null);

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
  // CARGAR DETALLES DEL EVENTO
  // ==========================================
  const abrirModalDetalles = async (solicitud) => {
    setSelectedRequest(solicitud);
    setSelectedRequestEvent(null);
    setLoadingEvent(true);
    setErrorEvent(null);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `http://localhost:4000/api/eventos-new/detalle/${solicitud.id_evento}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("No se pudo obtener la información completa del evento.");
      }

      const data = await res.json();
      setSelectedRequestEvent(data);
    } catch (err) {
      console.error("Error cargando detalles del evento:", err);
      setErrorEvent(err.message || "Ocurrió un error al cargar la información del evento.");
    } finally {
      setLoadingEvent(false);
    }
  };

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

  // Contadores y filtros dinámicos
  const [filtroActivo, setFiltroActivo] = useState("todas");
  const [orden, setOrden] = useState("recientes");
  
  const [gruposExpandidos, setGruposExpandidos] = useState({
    paquete: true,
    mobiliario: true,
    cocteles_cantidad: true,
    cocteles_costo: true
  });

  const [limitesVisibles, setLimitesVisibles] = useState({
    paquete: 3,
    mobiliario: 3,
    cocteles_cantidad: 3,
    cocteles_costo: 3
  });

  // Clasificar cada solicitud en las 4 categorías reales
  const obtenerCategoriaSolicitud = (solicitud) => {
    const tipo = String(solicitud.tipo_cambio || "").toLowerCase().trim();
    if (tipo === "paquete") return "paquete";
    if (tipo === "mobiliario") return "mobiliario";
    if (tipo === "cocteles") {
      try {
        const nuevos = typeof solicitud.datos_nuevos === "string" 
          ? JSON.parse(solicitud.datos_nuevos) 
          : solicitud.datos_nuevos;
        if (Array.isArray(nuevos) && nuevos.some(item => item.esAdicional === true || Number(item.precioAdicional) > 0)) {
          return "cocteles_costo";
        }
      } catch (e) {
        // Ignorar error de parsing
      }
      return "cocteles_cantidad";
    }
    return tipo;
  };

  // Extraer información resumida del cambio para mostrar en la tarjeta
  const obtenerDetallesCambio = (solicitud) => {
    const cat = obtenerCategoriaSolicitud(solicitud);
    let actual = "";
    let solicitado = "";

    try {
      const ant = typeof solicitud.datos_anteriores === "string" ? JSON.parse(solicitud.datos_anteriores) : solicitud.datos_anteriores;
      const nue = typeof solicitud.datos_nuevos === "string" ? JSON.parse(solicitud.datos_nuevos) : solicitud.datos_nuevos;

      if (cat === "paquete") {
        actual = ant?.paquete || "Medium";
        solicitado = nue?.paquete || "Premium";
        return (
          <>
            <span>• Paquete actual: <strong>{actual}</strong></span>
            <span className="separador-punto"> • </span>
            <span>Solicita: <strong>{solicitado}</strong></span>
          </>
        );
      }

      if (cat === "mobiliario") {
        actual = ant?.mobiliario || "Barra Clásica";
        solicitado = nue?.mobiliario || "Barra Premium";
        if (nue?.nombre) solicitado = nue.nombre;
        return (
          <>
            <span>• Mobiliario actual: <strong>{actual}</strong></span>
            <span className="separador-punto"> • </span>
            <span>Solicita: <strong>{solicitado}</strong></span>
          </>
        );
      }

      if (cat === "cocteles_cantidad") {
        actual = ant?.cantidad || "120";
        solicitado = nue?.cantidad || "160";
        if (Array.isArray(nue)) {
          solicitado = `${nue.length} cócteles`;
        }
        return (
          <>
            <span>• Selección actual: <strong>{actual}</strong></span>
            <span className="separador-punto"> • </span>
            <span>Solicita: <strong>{solicitado}</strong></span>
          </>
        );
      }

      if (cat === "cocteles_costo") {
        let coctelNombre = "Gin Tonic";
        let costoExtra = "1,500";
        if (Array.isArray(nue)) {
          const extraItem = nue.find(item => item.esAdicional || Number(item.precioAdicional) > 0);
          if (extraItem) {
            coctelNombre = extraItem.nombre;
            costoExtra = Number(extraItem.precioAdicional).toLocaleString("es-MX");
          }
        }
        return (
          <>
            <span>• Cóctel solicitado: <strong>{coctelNombre}</strong></span>
            <span className="separador-punto"> • </span>
            <span>Costo extra: <strong>${costoExtra} MXN</strong></span>
          </>
        );
      }
    } catch (e) {
      // Graceful fallback
    }

    return <span>{solicitud.descripcion || "Sin detalles específicos del cambio"}</span>;
  };

  const obtenerIniciales = (nombreCompleto) => {
    if (!nombreCompleto) return "U";
    const partes = String(nombreCompleto).trim().split(" ");
    if (partes.length >= 2) {
      return (partes[0].charAt(0) + partes[1].charAt(0)).toUpperCase();
    }
    return partes[0].slice(0, 2).toUpperCase();
  };

  const formatearFechaSolicitud = (fechaStr) => {
    if (!fechaStr) return "";
    const f = new Date(fechaStr);
    const dia = String(f.getDate()).padStart(2, '0');
    const mes = String(f.getMonth() + 1).padStart(2, '0');
    const anio = f.getFullYear();
    const horas = String(f.getHours()).padStart(2, '0');
    const minutos = String(f.getMinutes()).padStart(2, '0');
    return `Solicitado el ${dia}/${mes}/${anio} a las ${horas}:${minutos}`;
  };

  // LOADING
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

  // Contadores dinámicos calculados a partir de las solicitudes reales
  const totalTodas = solicitudes.length;
  const totalPaquetes = solicitudes.filter(s => obtenerCategoriaSolicitud(s) === "paquete").length;
  const totalMobiliario = solicitudes.filter(s => obtenerCategoriaSolicitud(s) === "mobiliario").length;
  const totalCantidad = solicitudes.filter(s => obtenerCategoriaSolicitud(s) === "cocteles_cantidad").length;
  const totalCosto = solicitudes.filter(s => obtenerCategoriaSolicitud(s) === "cocteles_costo").length;

  const totalPendientes = solicitudes.filter(
    (solicitud) => normalizarEstado(solicitud.estado) === "pendiente"
  ).length;

  // Filtrado real
  let solicitudesFiltradas = solicitudes.filter(s => {
    if (filtroActivo === "todas") return true;
    return obtenerCategoriaSolicitud(s) === filtroActivo;
  });

  // Ordenamiento real
  solicitudesFiltradas.sort((a, b) => {
    const fechaA = new Date(a.fecha_solicitud).getTime();
    const fechaB = new Date(b.fecha_solicitud).getTime();
    return orden === "recientes" ? fechaB - fechaA : fechaA - fechaB;
  });

  // Agrupamiento por tipo de solicitud
  const solicitudesAgrupadas = {
    paquete: [],
    mobiliario: [],
    cocteles_cantidad: [],
    cocteles_costo: []
  };

  solicitudesFiltradas.forEach(s => {
    const cat = obtenerCategoriaSolicitud(s);
    if (solicitudesAgrupadas[cat]) {
      solicitudesAgrupadas[cat].push(s);
    }
  });

  // Configuración de los grupos
  const CONFIG_GRUPOS = {
    paquete: {
      id: "paquete",
      titulo: "Paquetes",
      icono: "📦",
      clase: "grupo-paquetes"
    },
    mobiliario: {
      id: "mobiliario",
      titulo: "Mobiliario",
      icono: "🪑",
      clase: "grupo-mobiliario"
    },
    cocteles_cantidad: {
      id: "cocteles_cantidad",
      titulo: "Cantidad de Cócteles",
      icono: "🍸",
      clase: "grupo-cantidad"
    },
    cocteles_costo: {
      id: "cocteles_costo",
      titulo: "Cócteles con costo adicional",
      icono: "💲",
      clase: "grupo-costo"
    }
  };

  // Determinar qué grupos renderizar
  const categoriasAMostrar = filtroActivo === "todas"
    ? Object.keys(solicitudesAgrupadas).filter(cat => solicitudesAgrupadas[cat].length > 0)
    : [filtroActivo];

  return (
    <div className="admin-layout">
      <Sidebar />

      <main className="solicitudes-container">
        {/* ================= HEADER ================= */}
        <div className="solicitudes-header">
          <div>
            <h1>Solicitudes de cambio</h1>
            <p>Revisa y gestiona las solicitudes realizadas por los clientes.</p>
          </div>
          <span className="contador-pendientes">
            {totalPendientes} pendientes
          </span>
        </div>

        {/* ================= SECCIÓN FILTROS ================= */}
        <div className="seccion-filtros">
          <h4>Filtrar por tipo de solicitud</h4>
          <div className="filtros-scroll-container">
            <button 
              className={`filtro-card-btn ${filtroActivo === "todas" ? "active" : ""}`}
              onClick={() => setFiltroActivo("todas")}
            >
              <span className="filtro-nombre">Todas las solicitudes</span>
              <span className="filtro-count-badge">{totalTodas}</span>
            </button>

            <button 
              className={`filtro-card-btn ${filtroActivo === "paquete" ? "active" : ""}`}
              onClick={() => setFiltroActivo("paquete")}
            >
              <span className="filtro-nombre">Paquetes</span>
              <span className="filtro-count-badge">{totalPaquetes}</span>
            </button>

            <button 
              className={`filtro-card-btn ${filtroActivo === "mobiliario" ? "active" : ""}`}
              onClick={() => setFiltroActivo("mobiliario")}
            >
              <span className="filtro-nombre">Mobiliario</span>
              <span className="filtro-count-badge">{totalMobiliario}</span>
            </button>

            <button 
              className={`filtro-card-btn ${filtroActivo === "cocteles_cantidad" ? "active" : ""}`}
              onClick={() => setFiltroActivo("cocteles_cantidad")}
            >
              <span className="filtro-nombre">Cantidad de Cócteles</span>
              <span className="filtro-count-badge">{totalCantidad}</span>
            </button>

            <button 
              className={`filtro-card-btn ${filtroActivo === "cocteles_costo" ? "active" : ""}`}
              onClick={() => setFiltroActivo("cocteles_costo")}
            >
              <span className="filtro-nombre">Cócteles con costo adicional</span>
              <span className="filtro-count-badge">{totalCosto}</span>
            </button>
          </div>
        </div>

        {/* ================= CONTROLES DE LA LISTA ================= */}
        <div className="controles-lista-row">
          <h3>Lista de solicitudes</h3>
          <div className="ordenar-selector-box">
            <label htmlFor="ordenar">Ordenar por:</label>
            <select 
              id="ordenar" 
              className="ordenar-select"
              value={orden}
              onChange={(e) => setOrden(e.target.value)}
            >
              <option value="recientes">Más recientes</option>
              <option value="antiguas">Más antiguas</option>
            </select>
          </div>
        </div>

        {/* ================= LISTADO DE SOLICITUDES ================= */}
        {solicitudes.length === 0 ? (
          <div className="solicitudes-vacio-nueva">
            <h3>No hay solicitudes</h3>
            <p>No existen solicitudes de cambio registradas en el sistema.</p>
          </div>
        ) : solicitudesFiltradas.length === 0 ? (
          <div className="solicitudes-vacio-nueva">
            <h3>Sin resultados</h3>
            <p>No hay solicitudes que coincidan con el filtro seleccionado.</p>
          </div>
        ) : (
          <div className="grupos-lista-container">
            {categoriasAMostrar.map(cat => {
              const config = CONFIG_GRUPOS[cat];
              if (!config) return null;

              const items = solicitudesAgrupadas[cat] || [];
              const expandido = gruposExpandidos[cat];
              const limite = limitesVisibles[cat];
              const itemsVisibles = items.slice(0, limite);
              const restantes = items.length - limite;

              return (
                <div className={`grupo-seccion-card ${config.clase}`} key={cat}>
                  {/* Encabezado del grupo */}
                  <div 
                    className="grupo-header-clickable"
                    onClick={() => setGruposExpandidos(prev => ({ ...prev, [cat]: !prev[cat] }))}
                  >
                    <div className="grupo-header-left">
                      <span className="grupo-avatar-icono">{config.icono}</span>
                      <div className="grupo-textos">
                        <h4>{config.titulo}</h4>
                        <span className="grupo-sublabel">{items.length} {items.length === 1 ? 'solicitud' : 'solicitudes'}</span>
                      </div>
                    </div>
                    <span className={`grupo-toggle-arrow ${expandido ? "expanded" : ""}`}>
                      ▼
                    </span>
                  </div>

                  {/* Lista expandible */}
                  {expandido && (
                    <div className="grupo-cuerpo-lista">
                      {items.length === 0 ? (
                        <div className="grupo-vacio-msg">No hay solicitudes de este tipo</div>
                      ) : (
                        <div className="items-solicitudes-flex">
                          {itemsVisibles.map(solicitud => {
                            const iniciales = obtenerIniciales(solicitud.cliente);
                            const estadoNormalizado = normalizarEstado(solicitud.estado);
                            
                            return (
                              <div className="solicitud-fila-horizontal" key={solicitud.id_solicitud_cambio}>
                                {/* Columna Izquierda: Avatar e Info Básica */}
                                <div className="fila-col-cliente">
                                  <div className="avatar-iniciales">{iniciales}</div>
                                  <div className="cliente-info-nombre">
                                    <h5>{solicitud.cliente || "Cliente"}</h5>
                                    <span className={`badge-estado ${estadoNormalizado}`}>
                                      {solicitud.estado}
                                    </span>
                                  </div>
                                </div>

                                {/* Columna Central: Información del Evento e Integración del Cambio */}
                                <div className="fila-col-detalles">
                                  <div className="evento-cabecera">
                                    <strong>Evento:</strong> {solicitud.fecha_evento ? new Date(solicitud.fecha_evento).toLocaleDateString("es-MX") : "Por definir"}
                                  </div>
                                  <div className="evento-especifico-cambio">
                                    {obtenerDetallesCambio(solicitud)}
                                  </div>
                                  <div className="solicitud-fecha-meta">
                                    {formatearFechaSolicitud(solicitud.fecha_solicitud)}
                                  </div>
                                </div>

                                {/* Columna Derecha: Botones de Acción */}
                                <div className="fila-col-acciones">
                                  <div className="acciones-botones-grupo">
                                    <button
                                      type="button"
                                      className="btn-ver-detalles-moderno"
                                      onClick={() => abrirModalDetalles(solicitud)}
                                    >
                                      Ver detalles
                                    </button>
                                    <button
                                      type="button"
                                      className="btn-editar-moderno"
                                      onClick={() =>
                                        navigate(
                                          `/admin/eventos/editar/${solicitud.id_evento}?id_solicitud_cambio=${solicitud.id_solicitud_cambio}`
                                        )
                                      }
                                    >
                                      ✎ Editar
                                    </button>
                                  </div>

                                  {/* Botones de Aprobación rápida para estados pendientes */}
                                  {estadoNormalizado === "pendiente" && (
                                    <div className="acciones-botones-resolucion">
                                      <button
                                        type="button"
                                        className="btn-aprobar-rapido"
                                        onClick={() => cambiarEstado(solicitud.id_solicitud_cambio, "aprobada")}
                                      >
                                        ✓ Aprobar
                                      </button>
                                      <button
                                        type="button"
                                        className="btn-rechazar-rapido"
                                        onClick={() => cambiarEstado(solicitud.id_solicitud_cambio, "rechazada")}
                                      >
                                        ✕ Rechazar
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Botón Ver Más */}
                      {restantes > 0 && (
                        <button
                          type="button"
                          className="btn-ver-solicitudes-mas"
                          onClick={() => setLimitesVisibles(prev => ({ ...prev, [cat]: prev[cat] + 5 }))}
                        >
                          Ver {restantes} {restantes === 1 ? 'solicitud' : 'solicitudes'} más
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* ================= MODAL DETALLES ================= */}
      {selectedRequest && (
        <div className="modal-overlay" onClick={() => setSelectedRequest(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detalles de la Solicitud y Evento</h2>
              <button className="close-btn" onClick={() => setSelectedRequest(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              {/* SECCIÓN 1: DETALLES DE LA SOLICITUD */}
              <div className="modal-section">
                <h4 className="modal-section-title">Información de la Solicitud</h4>
                <div className="event-info-grid" style={{ marginBottom: "20px" }}>
                  <div className="info-item">
                    <Tag className="info-item-icon" size={18} color="#a16207" />
                    <div className="info-item-content">
                      <label>Tipo de cambio</label>
                      <p style={{ textTransform: "capitalize" }}>{selectedRequest.tipo_cambio}</p>
                    </div>
                  </div>
                  <div className="info-item">
                    <Clock className="info-item-icon" size={18} color="#a16207" />
                    <div className="info-item-content">
                      <label>Solicitado el</label>
                      <p>{new Date(selectedRequest.fecha_solicitud).toLocaleString("es-MX")}</p>
                    </div>
                  </div>
                  <div className="info-item">
                    <FileText className="info-item-icon" size={18} color="#a16207" />
                    <div className="info-item-content">
                      <label>Estado</label>
                      <span className={`estado ${selectedRequest.estado}`} style={{ display: "inline-block", marginTop: "4px" }}>
                        {selectedRequest.estado}
                      </span>
                    </div>
                  </div>
                </div>

                <p style={{ fontSize: "13.5px", margin: "10px 0" }}>
                  <strong>Descripción / Observaciones: </strong>{selectedRequest.descripcion || "Sin descripción específica"}
                </p>

                {selectedRequest.datos_anteriores && (
                  <div className="datos-cambio" style={{ marginTop: "10px" }}>
                    <strong>Valores Anteriores:</strong>
                    <pre>{formatearDatos(selectedRequest.datos_anteriores)}</pre>
                  </div>
                )}

                {selectedRequest.datos_nuevos && (
                  <div className="datos-cambio datos-nuevos" style={{ marginTop: "10px" }}>
                    <strong>Valores Solicitados / Nuevos:</strong>
                    <pre>{formatearDatos(selectedRequest.datos_nuevos)}</pre>
                  </div>
                )}
              </div>

              {/* SECCIÓN 2: INFORMACIÓN COMPLETA DEL EVENTO */}
              <div className="modal-section">
                <h4 className="modal-section-title">Información Completa del Evento Real</h4>
                {loadingEvent ? (
                  <div className="modal-loader">
                    <Loader2 className="spinner" size={32} color="#a16207" />
                    <p>Cargando información del evento desde barfest_new...</p>
                  </div>
                ) : errorEvent ? (
                  <div style={{ color: "#ef4444", fontSize: "14px", padding: "10px" }}>
                    ❌ {errorEvent}
                  </div>
                ) : selectedRequestEvent ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                    {/* Grid Datos Generales */}
                    <div className="event-info-grid">
                      <div className="info-item">
                        <User className="info-item-icon" size={18} color="#a16207" />
                        <div className="info-item-content">
                          <label>Cliente</label>
                          <p>{selectedRequestEvent.cliente.nombre} {selectedRequestEvent.cliente.apellidos}</p>
                        </div>
                      </div>
                      <div className="info-item">
                        <Phone className="info-item-icon" size={18} color="#a16207" />
                        <div className="info-item-content">
                          <label>Teléfono</label>
                          <p>{selectedRequestEvent.cliente.telefono || "—"}</p>
                        </div>
                      </div>
                      <div className="info-item">
                        <Mail className="info-item-icon" size={18} color="#a16207" />
                        <div className="info-item-content">
                          <label>Correo</label>
                          <p>{selectedRequestEvent.cliente.correo}</p>
                        </div>
                      </div>
                      <div className="info-item">
                        <Calendar className="info-item-icon" size={18} color="#a16207" />
                        <div className="info-item-content">
                          <label>Fecha de Evento</label>
                          <p>{selectedRequestEvent.evento.fecha_evento ? selectedRequestEvent.evento.fecha_evento.slice(0, 10) : "—"}</p>
                        </div>
                      </div>
                      <div className="info-item">
                        <Sparkles className="info-item-icon" size={18} color="#a16207" />
                        <div className="info-item-content">
                          <label>Tipo de Evento</label>
                          <p>{selectedRequestEvent.evento.tipo_evento || "—"}</p>
                        </div>
                      </div>
                      <div className="info-item">
                        <MapPin className="info-item-icon" size={18} color="#a16207" />
                        <div className="info-item-content">
                          <label>Ubicación / Ciudad</label>
                          <p>{selectedRequestEvent.evento.ubicacion || "—"}</p>
                        </div>
                      </div>
                      <div className="info-item">
                        <Users className="info-item-icon" size={18} color="#a16207" />
                        <div className="info-item-content">
                          <label>Invitados</label>
                          <p>{selectedRequestEvent.evento.numero_personas} personas</p>
                        </div>
                      </div>
                      <div className="info-item">
                        <Clock className="info-item-icon" size={18} color="#a16207" />
                        <div className="info-item-content">
                          <label>Servicio / Modalidad</label>
                          <p>{selectedRequestEvent.evento.horas_servicio ? `${selectedRequestEvent.evento.horas_servicio} hrs` : "Bienvenida"} ({selectedRequestEvent.evento.nombre_modalidad})</p>
                        </div>
                      </div>
                      <div className="info-item">
                        <Tag className="info-item-icon" size={18} color="#a16207" />
                        <div className="info-item-content">
                          <label>Paquete</label>
                          <p>{selectedRequestEvent.evento.nombre_paquete}</p>
                        </div>
                      </div>
                    </div>

                    {/* Cócteles y Mobiliario */}
                    <div className="items-list-container">
                      <div className="items-card">
                        <h5>Cócteles Seleccionados</h5>
                        {selectedRequestEvent.selectedCocteles && selectedRequestEvent.selectedCocteles.length > 0 ? (
                          <ul className="items-list">
                            {selectedRequestEvent.selectedCocteles.map(coctel => (
                              <li key={coctel.id}>{coctel.nombre}</li>
                            ))}
                          </ul>
                        ) : (
                          <p style={{ margin: 0, fontSize: "13px", color: "#78716c" }}>Ninguno seleccionado</p>
                        )}
                      </div>

                      <div className="items-card">
                        <h5>Mobiliario Seleccionado</h5>
                        {selectedRequestEvent.selectedMobiliarios && selectedRequestEvent.selectedMobiliarios.length > 0 ? (
                          <ul className="items-list">
                            {selectedRequestEvent.selectedMobiliarios.map(mob => (
                              <li key={mob.id}>{mob.nombre}</li>
                            ))}
                          </ul>
                        ) : (
                          <p style={{ margin: 0, fontSize: "13px", color: "#78716c" }}>Ninguno seleccionado</p>
                        )}
                      </div>
                    </div>

                    {/* Cotización */}
                    <div className="cotizacion-summary">
                      <h5 style={{ margin: "0 0 14px 0", fontSize: "0.88rem", fontWeight: "700", color: "#8c6a48", textTransform: "uppercase" }}>Cotización del Evento</h5>
                      <div className="cotizacion-grid">
                        <div className="cotizacion-item">
                          <label>Subtotal</label>
                          <p>${selectedRequestEvent.cotizacion?.subtotal || "0.00"}</p>
                        </div>
                        <div className="cotizacion-item">
                          <label>IVA</label>
                          <p>${selectedRequestEvent.cotizacion?.iva || "0.00"}</p>
                        </div>
                        <div className="cotizacion-item">
                          <label>Extra Cóctel</label>
                          <p>${selectedRequestEvent.cotizacion?.costo_extra_coctel || "0.00"}</p>
                        </div>
                        <div className="cotizacion-item">
                          <label>Extra Mobiliario</label>
                          <p>${selectedRequestEvent.cotizacion?.costo_extra_mobiliario || "0.00"}</p>
                        </div>
                      </div>
                      <div className="cotizacion-total-row">
                        <label>Total del Evento</label>
                        <p>${selectedRequestEvent.cotizacion?.total || "0.00"}</p>
                      </div>
                    </div>

                    {/* Mapa de Ubicación */}
                    <div>
                      <h5 style={{ margin: "0 0 8px 0", fontSize: "0.88rem", fontWeight: "700", color: "#8c6a48", textTransform: "uppercase" }}>Ubicación en Google Maps</h5>
                      {selectedRequestEvent.evento.link_maps ? (
                        <a
                          href={selectedRequestEvent.evento.link_maps}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="modal-map-link"
                        >
                          <div className="modal-map-marker">
                            <MapPin size={24} className="modal-map-pin" />
                            <div className="modal-map-pulse"></div>
                          </div>
                          <span className="modal-map-text">Ver en Google Maps</span>
                        </a>
                      ) : (
                        <div className="no-map-placeholder">Sin mapa registrado</div>
                      )}
                    </div>
                  </div>
                ) : (
                  <p style={{ margin: 0, fontSize: "13.5px", color: "#64748b" }}>No se pudo cargar el evento.</p>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-cerrar-modal" onClick={() => setSelectedRequest(null)}>
                Cerrar
              </button>
              <button 
                className="btn-editar-modal"
                onClick={() => {
                  setSelectedRequest(null);
                  navigate(`/admin/eventos/editar/${selectedRequest.id_evento}?id_solicitud_cambio=${selectedRequest.id_solicitud_cambio}`);
                }}
              >
                <Pencil size={15} /> Editar Evento Completo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
