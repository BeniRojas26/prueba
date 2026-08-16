import { useState, useEffect } from "react";
import "./Cotizaciones.css";
import Sidebar from "../../../features/Sidebar/Sidebar";
import {
  FileText,
  Clock,
  CheckCircle,
  DollarSign,
  Search,
  Eye,
  X,
  Calendar,
  Users,
  Check,
  Package,
  Inbox,
  Pencil,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../../../api/config";

const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

export default function Cotizaciones() {
  const [activarMenu, setActivarMenu] = useState("cotizaciones");

  // ESTADOS DE DATOS REALES DE BD
  const [cotizaciones, setCotizaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [vista, setVista] = useState("solicitudes");

  // FILTROS Y CONTROLES DE BÚSQUEDA
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("Todas");
  const [selectedYear, setSelectedYear] = useState("Todos");
  const [selectedMonth, setSelectedMonth] = useState("Todos");

  // MODAL Y OPCIONES DE ENVÍO
  const [showModal, setShowModal] = useState(false);
  const [selectedClientModal, setSelectedClientModal] = useState(null);
  const [enviarCorreo, setEnviarCorreo] = useState(true);
  const [enviarWhatsapp, setEnviarWhatsapp] = useState(false);

  const navigate = useNavigate();

  // CONSUMO DE API / BD
  const fetchCotizaciones = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const url =
        vista === "solicitudes"
          ? `${API_URL}/solicitudes`
          : `${API_URL}/cotizaciones`;

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // PRIMERO obtenemos los datos
      const data = await res.json().catch(() => null);

      // AHORA sí podemos imprimirlos
      console.log("Datos recibidos de la API:", data);

      // Verificar si el servidor respondió con error
      if (!res.ok) {
        throw new Error(
          data?.mensaje || "Error al obtener información del servidor"
        );
      }

      // Asegurarnos de tener un array
      const arrayDatos = Array.isArray(data)
        ? data
        : (data?.cotizaciones || data?.solicitudes || []);

      const transformadas = arrayDatos.map((item) => ({
        id:
          vista === "solicitudes"
            ? item.id_solicitud
            : item.id_cotizacion,

        id_cliente: item.id_cliente,

        id_solicitud: item.id_solicitud,

        id_evento: item.id_evento,

        cliente: `${item.nombre || ""} ${item.apellidos || ""}`.trim(),

        email: item.correo,

        telefono: item.telefono,

        evento: item.tipo_evento || "Evento",

        fechaEvento: item.fecha_evento,

        personas: item.cantidad_personas,

        paquete: item.nombre_paquete,

        monto:
          vista === "solicitudes"
            ? item.total_estimado
            : item.total,

        estado: item.estado?.trim() || "Pendiente",

        fechaCreada:
          vista === "solicitudes"
            ? item.fecha_solicitud
            : item.fecha_cotizacion,

        tieneCuenta: !!item.id_cliente,

        id_admin: item.id_admin || null,

        asesorNombre: item.asesor_nombre
          ? `${item.asesor_nombre} ${item.asesor_apellidos || ""
            }`.trim()
          : null,
      }));

      setCotizaciones(transformadas);

    } catch (error) {
      console.error("Error al obtener cotizaciones:", error);
      setCotizaciones([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCotizaciones();
  }, [vista]);

  // FILTRADO DINÁMICO
  const cotizacionesFiltradas = cotizaciones.filter((item) => {
    const clienteMatch = item.cliente
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());

    const emailMatch = item.email
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());

    if (searchTerm && !clienteMatch && !emailMatch) {
      return false;
    }

    const fecha = new Date(item.fechaEvento);

    if (isNaN(fecha.getTime())) {
      return false;
    }

    const año = fecha.getFullYear().toString();
    const mes = MESES[fecha.getMonth()];

    if (vista === "cotizaciones") {
      if (selectedYear !== "Todos" && año !== selectedYear) {
        return false;
      }

      if (selectedMonth !== "Todos" && mes !== selectedMonth) {
        return false;
      }
    }

    if (vista === "solicitudes") {
      return item.estado === "Pendiente";
    }

    if (vista === "cotizaciones") {
      if (activeTab === "Contratados") {
        return item.estado === "Aprobada";
      }

      if (activeTab === "Rechazadas") {
        return item.estado === "Rechazada";
      }

      return item.estado === "Aprobada" || item.estado === "Rechazada";
    }

    return true;
  });

  // MÉTRICAS CALCULADAS DINÁMICAMENTE
  const totalCotizaciones = cotizaciones.length;
  const nuevasCount = cotizaciones.filter(
    (c) => c.estado === "Pendiente",
  ).length;
  const contratadosCount = cotizaciones.filter(
    (c) => c.estado === "Aprobada",
  ).length;
  const valorContratadoTotal = cotizaciones
    .filter((c) => c.estado === "Aprobada" || c.estado === "Contratado")
    .reduce((sum, item) => sum + Number(item.monto || 0), 0);

  const handleOpenModal = (item) => {
    setSelectedClientModal(item);
    setEnviarCorreo(true);
    setEnviarWhatsapp(false);
    setShowModal(true);
  };

  const editarCotizacion = (item) => {
    if (item.id_evento) {
      navigate(`/admin/eventos/editar/${item.id_evento}`);
      return;
    }

    if (item.id_solicitud) {
      navigate(`/admin/eventos/crear?id_solicitud=${item.id_solicitud}`);
      return;
    }

    alert("No se encontró la solicitud vinculada a esta cotización.");
  };

  const aprobarDirecto = async (item) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/solicitudes/${item.id}/aprobar`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            enviarCorreo: false,
            enviarWhatsapp: false,
          }),
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.mensaje || "No se pudo aprobar la solicitud");
      }

      alert(data.mensaje || "Solicitud aprobada correctamente");

      setCotizaciones((prev) =>
        prev.map((c) =>
          c.id === item.id
            ? {
              ...c,
              estado: "Aprobada",
            }
            : c,
        ),
      );
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  const aprobarSolicitudModal = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/solicitudes/${selectedClientModal.id}/aprobar`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            enviarCorreo,
            enviarWhatsapp,
          }),
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.mensaje || "No se pudo aprobar la solicitud y crear la cuenta",
        );
      }

      if (enviarWhatsapp && selectedClientModal.telefono && data.whatsapp) {
        const telefonoLimpio = selectedClientModal.telefono.replace(/\D/g, "");

        window.open(
          `https://wa.me/52${telefonoLimpio}?text=${encodeURIComponent(data.whatsapp)}`,
          "_blank",
        );
      }

      alert(data.mensaje || "Cuenta creada y solicitud aprobada con éxito");

      setCotizaciones((prev) =>
        prev.map((c) =>
          c.id === selectedClientModal.id
            ? {
              ...c,
              estado: "Aprobada",
              tieneCuenta: true,
            }
            : c,
        ),
      );

      setShowModal(false);
      setSelectedClientModal(null);
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  const tomarCotizacion = async (item) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_URL}/solicitudes/${item.id}/asignar`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          }
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.mensaje || "No se pudo asignar el asesor");
      }

      alert(data.mensaje || "Te has asignado correctamente a esta cotización.");

      setCotizaciones((prev) =>
        prev.map((c) =>
          c.id === item.id
            ? {
              ...c,
              id_admin: data.asesor?.id_admin,
              asesorNombre: data.asesor?.nombre,
            }
            : c
        )
      );
    } catch (error) {
      console.error("[tomarCotizacion] Error:", error);
      alert(error.message);
    }
  };

  const rechazarSolicitud = async (item) => {
    try {
      const confirmar = window.confirm(
        "¿Seguro que deseas rechazar esta solicitud?",
      );

      if (!confirmar) return;

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/solicitudes/${item.id}/estado`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            estado: "Rechazada",
          }),
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.mensaje || "No se pudo rechazar");
      }

      setCotizaciones((prev) =>
        prev.map((c) =>
          c.id === item.id
            ? {
              ...c,
              estado: "Rechazada",
            }
            : c,
        ),
      );

      alert("Solicitud rechazada correctamente");
    } catch (error) {
      console.error("Error:", error);
      alert(error.message);
    }
  };

  const añosDisponibles = [
    "Todos",
    ...new Set(
      cotizaciones
        .map((item) => {
          const fecha = new Date(item.fechaEvento);
          return isNaN(fecha.getTime()) ? null : fecha.getFullYear().toString();
        })
        .filter(Boolean),
    ),
  ].sort((a, b) => {
    if (a === "Todos") return -1;
    if (b === "Todos") return 1;
    return Number(b) - Number(a);
  });

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />

      <div className="dashboard-content">
        <header className="cotizaciones-header">
          <h1>Cotizaciones</h1>
          <p className="subtitle">Gestión de solicitudes de cotización</p>
        </header>

        {/* TARJETAS KPI */}
        <div className="kpis-grid">
          <div className="kpi-card-c">
            <div className="kpi-icon-c icon-brown">
              <FileText size={20} color="#ffffff" />
            </div>
            <div className="kpi-text-c">
              <h2>{totalCotizaciones}</h2>
              <p>Total</p>
            </div>
          </div>

          <div className="kpi-card-c">
            <div className="kpi-icon-c icon-yellow">
              <Clock size={20} color="#ffffff" />
            </div>
            <div className="kpi-text-c">
              <h2>{nuevasCount}</h2>
              <p>Nuevas cotizaciones</p>
            </div>
          </div>

          <div className="kpi-card-c">
            <div className="kpi-icon-c icon-green">
              <CheckCircle size={20} color="#ffffff" />
            </div>
            <div className="kpi-text-c">
              <h2>{contratadosCount}</h2>
              <p>Contratados</p>
            </div>
          </div>

          <div className="kpi-card-c">
            <div className="kpi-icon-c icon-gray">
              <DollarSign size={20} color="#ffffff" />
            </div>
            <div className="kpi-text-c">
              <h2>${valorContratadoTotal.toLocaleString()}</h2>
              <p>Valor contratado</p>
            </div>
          </div>
        </div>

        {/* CONTENEDOR PRINCIPAL */}
        <div className="main-cotizaciones-card">
          <div className="top-filter-bar">
            <h3>Lista de Cotizaciones</h3>
            <div className="tabs-group">
              <button
                className={`tab-btn ${vista === "solicitudes" ? "active" : ""}`}
                onClick={() => setVista("solicitudes")}
              >
                Solicitudes
              </button>

              <button
                className={`tab-btn ${vista === "cotizaciones" ? "active" : ""}`}
                onClick={() => setVista("cotizaciones")}
              >
                Cotizaciones
              </button>
            </div>

            {vista === "cotizaciones" && (
              <div className="filters-right">
                <select
                  className="select-dropdown"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                >
                  <option value="Todos">Todos los años</option>

                  {añosDisponibles
                    .filter((año) => año !== "Todos")
                    .map((año) => (
                      <option key={año} value={año}>
                        {año}
                      </option>
                    ))}
                </select>

                <select
                  className="select-dropdown"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                >
                  <option value="Todos">Todos los meses</option>

                  {MESES.map((mes) => (
                    <option key={mes} value={mes}>
                      {mes}
                    </option>
                  ))}
                </select>

                <div className="tabs-group">
                  {[
                    { id: "Todas", label: `Todas (${totalCotizaciones})` },
                    { id: "Nuevas", label: `Nuevas (${nuevasCount})` },
                    {
                      id: "Contratados",
                      label: `Contratados (${contratadosCount})`,
                    },
                    { id: "Rechazadas", label: `Rechazadas` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
                      onClick={() => setActiveTab(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* BUSCADOR */}
          <div className="search-input-wrapper">
            <Search className="search-icon-c" size={18} color="#94a3b8" />
            <input
              type="text"
              placeholder="Buscar por cliente o email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="empty-state-box">
              <p>Cargando información desde la base de datos...</p>
            </div>
          ) : cotizacionesFiltradas.length === 0 ? (
            <div className="empty-state-box">
              <Inbox size={44} color="#94a3b8" />
              <h4>No hay cotizaciones para mostrar</h4>
              <p>
                Las solicitudes realizadas por clientes aparecerán
                automáticamente aquí.
              </p>
            </div>
          ) : (
            <div className="cotizaciones-list">
              {cotizacionesFiltradas.map((item) => (
                <div
                  key={item.id || item._id}
                  className={`cotizacion-card card-${item.cardStyle || "gold"}`}
                >
                  <div className="card-info-side">
                    <div className="client-header-line">
                      <span className="client-name-title">{item.cliente}</span>
                      <span
                        className={`status-tag tag-${item.estado?.toLowerCase()}`}
                      >
                        {item.estado}
                      </span>
                    </div>

                    <p className="client-contact">
                      {item.email} | {item.telefono}
                    </p>

                    <div className="event-details-row">
                      <span>
                        <Package size={14} color="#64748b" /> {item.evento}
                      </span>
                      <span>
                        <Calendar size={14} color="#64748b" />{" "}
                        {item.fechaEvento}
                      </span>
                      <span>
                        <Users size={14} color="#64748b" /> {item.personas}{" "}
                        Personas
                      </span>
                      <span>{item.paquete}</span>
                    </div>

                    {item.asesorNombre && (
                      <div className="advisor-assigned-line">
                        <strong>Asesor asignado:</strong> {item.asesorNombre}
                      </div>
                    )}
                  </div>

                  <div className="card-actions-side">
                    <div className="price-box">
                      <span className="price-amount">
                        ${Number(item.monto || 0).toLocaleString()}
                      </span>
                      <span className="creation-date">
                        Creada: {item.fechaCreada}
                      </span>
                    </div>

                    <div className="buttons-row">
                      <button
                        className="btn-editar-cotizacion"
                        title="Editar cotización"
                        onClick={() => editarCotizacion(item)}
                      >
                        <Pencil size={15} />
                        Editar cotización
                      </button>

                      <button
                        className="action-circle-btn"
                        title="Ver panel del cliente"
                        onClick={() =>
                          navigate(
                            `/admin/cliente/${item.id_cliente}/dashboard`,
                          )
                        }
                      >
                        <Eye size={16} color="#475569" />
                      </button>

                      {item.estado === "Pendiente" && (
                        <>
                          {!item.id_admin && (
                            <button
                              className="btn-tomar-cotizacion"
                              onClick={() => tomarCotizacion(item)}
                            >
                              Tomar cotización
                            </button>
                          )}

                          <button
                            className="btn-crear-cuenta"
                            onClick={() =>
                              navigate(
                                `/admin/eventos/crear?id_solicitud=${item.id}`
                              )
                            }
                          >
                            Crear evento
                          </button>

                          <button
                            className="btn-cancel-red"
                            title="Rechazar solicitud"
                            onClick={() => rechazarSolicitud(item)}
                          >
                            <X size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* MODAL CREAR CUENTA */}
        {showModal && selectedClientModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header-line">
                <h3>Crear cuenta y Aprobar</h3>
                <button
                  className="close-btn"
                  onClick={() => setShowModal(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="form-group">
                <label>Nombre completo</label>
                <input
                  type="text"
                  defaultValue={selectedClientModal.cliente}
                  readOnly
                />
              </div>

              <div className="form-group">
                <label>Correo electrónico</label>
                <input
                  type="email"
                  defaultValue={selectedClientModal.email}
                  readOnly
                />
              </div>

              <div className="form-group">
                <label>Teléfono</label>
                <input
                  type="text"
                  defaultValue={selectedClientModal.telefono}
                  readOnly
                />
              </div>

              <div className="note-box">
                <p>
                  NOTA: El usuario y la contraseña temporal se generarán
                  automáticamente en el sistema al aprobar.
                </p>
              </div>

              <div className="checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={enviarCorreo}
                    onChange={(e) => setEnviarCorreo(e.target.checked)}
                  />{" "}
                  Enviar credenciales por correo electrónico.
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={enviarWhatsapp}
                    onChange={(e) => setEnviarWhatsapp(e.target.checked)}
                  />{" "}
                  Preparar y abrir WhatsApp con el mensaje de confirmación.
                </label>
              </div>

              <div className="modal-actions">
                <button
                  className="btn-modal-cancel"
                  onClick={() => setShowModal(false)}
                >
                  Cancelar
                </button>
                <button
                  className="btn-modal-confirm"
                  onClick={aprobarSolicitudModal}
                >
                  Confirmar y Crear Cuenta
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
