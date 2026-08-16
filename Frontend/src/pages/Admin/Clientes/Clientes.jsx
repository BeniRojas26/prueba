import { useState, useEffect } from "react";
import "./Clientes.css";
import Sidebar from "../../../features/Sidebar/Sidebar";

import {
  Search,
  Mail,
  Phone,
  Calendar,
  BadgeCheck,
  MoreHorizontal,
  ArrowLeft,
  Loader2,
  Users,
} from "lucide-react";

export default function Clientes() {
  // Control del menú lateral del panel admin
  const [activarMenu, setActivarMenu] = useState("clientes");

  // Lista de clientes obtenidos desde el backend
  const [clientes, setClientes] = useState([]);

  // Estados de carga y errores
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Búsqueda de clientes
  const [searchTerm, setSearchTerm] = useState("");

  // Menú de acciones por cliente
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Cliente seleccionado para ver detalles
  const [selectedCliente, setSelectedCliente] = useState(null);

  // Vista secundaria (historial / pagos)
  const [mostrarModalEstado, setMostrarModalEstado] = useState(false);
  const [clienteEstado, setClienteEstado] = useState(null);
  const [activeSubView, setActiveSubView] = useState(null);

  // Modal agregar pago
  const [mostrarModalPago, setMostrarModalPago] = useState(false);
  const [clientePago, setClientePago] = useState(null);
  const [eventosCliente, setEventosCliente] = useState([]);
  const [eventoSeleccionado, setEventoSeleccionado] = useState(null);

  const [datosPago, setDatosPago] = useState({
    monto: "",
    metodo_pago: "Transferencia",
    concepto: "Anticipo",
    referencia_pago: "",
    estado_pago: "Confirmado",
  });

  const [nuevoPago, setNuevoPago] = useState({
    id_evento: "",
    monto: "",
    metodo_pago: "Transferencia",
    concepto: "Anticipo",
    referencia_pago: "",
    estado_pago: "Confirmado",
  });

  useEffect(() => {
    const fetchClientes = async () => {
      try {
        setLoading(true);
        setError(null);

        const token = localStorage.getItem("token");

        const response = await fetch("https://barfest-backend-production.up.railway.app/clientes", {
          method: "GET",
          headers: {
            // Middleware verificarToken necesita este formato
            Authorization: `Bearer ${token}`,

            "Content-Type": "application/json",
          },
        });

        // Si el token expiró o no tiene permisos
        if (response.status === 401 || response.status === 403) {
          throw new Error("No tienes permisos para ver clientes");
        }

        if (!response.ok) {
          throw new Error("Error al obtener clientes");
        }

        const data = await response.json();

        // Guardamos clientes recibidos del backend
        setClientes(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error cargando clientes:", error);

        setError(error.message);

        setClientes([]);
      } finally {
        setLoading(false);
      }
    };

    fetchClientes();
  }, []);

  const clientesFiltrados = clientes.filter(
    (cliente) =>
      cliente.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cliente.apellidos?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cliente.correo?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // Abrir/cerrar menú de acciones del cliente

  const toggleMenu = (id_cliente) => {
    setActiveMenuId(activeMenuId === id_cliente ? null : id_cliente);
  };

  /*
    Abrir vista secundaria

    Ejemplos:

    historial
    pagos

  */

  const handleOpenSubView = async (cliente, type) => {
    setActiveMenuId(null);

    if (type === "pagos") {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          `https://barfest-backend-production.up.railway.app/pagos/cliente/${cliente.id_cliente}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const pagos = await response.json();

        setSelectedCliente({
          ...cliente,
          historialPagos: pagos,
        });
      } catch (error) {
        console.error("Error cargando pagos:", error);
      }
    } else {
      setSelectedCliente(cliente);
    }

    setActiveSubView(type);
  };

  // Regresar a lista principal

  const handleRegresar = () => {
    setSelectedCliente(null);

    setActiveSubView(null);
  };
  const cambiarEstado = (cliente) => {
    setClienteEstado(cliente);
    setMostrarModalEstado(true);
    setActiveMenuId(null);
  };

  const agregarPago = async (cliente) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `https://barfest-backend-production.up.railway.app/eventos/cliente/${cliente.id_cliente}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Error al cargar eventos");
      }

      const eventos = await response.json();

      setClientePago(cliente);
      setEventosCliente(eventos);

      setNuevoPago({
        id_evento: eventos.length === 1 ? eventos[0].id_evento : "",
        monto: "",
        metodo_pago: "Transferencia",
        concepto: "Anticipo",
        referencia_pago: "",
        estado_pago: "Confirmado",
      });

      setMostrarModalPago(true);
      setActiveMenuId(null);
    } catch (error) {
      console.error(error);
      alert("No se pudieron cargar los eventos del cliente");
    }
  };

  const guardarEstado = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `https://barfest-backend-production.up.railway.app/clientes/${clienteEstado.id_cliente}/estado`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            estado_cliente: clienteEstado.estado_cliente,
          }),
        },
      );

      if (!response.ok) {
        throw new Error("No se pudo actualizar el estado");
      }

      // Actualizar la lista sin volver a consultar la API
      setClientes((prev) =>
        prev.map((cliente) =>
          cliente.id_cliente === clienteEstado.id_cliente
            ? {
                ...cliente,
                estado_cliente: clienteEstado.estado_cliente,
              }
            : cliente,
        ),
      );

      setMostrarModalEstado(false);
      setClienteEstado(null);
    } catch (error) {
      console.error(error);
      alert("Error al actualizar el estado del cliente");
    }
  };

  const guardarPago = async () => {
    try {
      if (!nuevoPago.id_evento) {
        alert("Selecciona un evento");
        return;
      }

      const token = localStorage.getItem("token");

      const response = await fetch("https://barfest-backend-production.up.railway.app/pagos", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(nuevoPago),
      });

      if (!response.ok) {
        throw new Error("No se pudo registrar el pago");
      }

      if (selectedCliente?.id_cliente === clientePago?.id_cliente) {
        try {
          const pagosResponse = await fetch(
            `https://barfest-backend-production.up.railway.app/pagos/cliente/${clientePago.id_cliente}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );

          if (pagosResponse.ok) {
            const pagosActualizados = await pagosResponse.json();
            setSelectedCliente((prev) =>
              prev ? { ...prev, historialPagos: pagosActualizados } : prev,
            );
          }
        } catch (refreshError) {
          console.error("Error refrescando historial de pagos:", refreshError);
        }
      }

      alert("Pago registrado correctamente");

      setMostrarModalPago(false);

      setClientePago(null);
      setEventosCliente([]);

      setNuevoPago({
        id_evento: "",
        monto: "",
        metodo_pago: "Transferencia",
        concepto: "Anticipo",
        referencia_pago: "",
        estado_pago: "Confirmado",
      });
    } catch (error) {
      console.error(error);
      alert("Error al registrar el pago");
    }
  };

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />

      <div className="dashboard-content">
        <header className="clientes-header">
          <h1>Gestión de Clientes</h1>
          <p className="subtitle">
            {loading
              ? "Cargando clientes..."
              : `${clientesFiltrados.length} Clientes registrados`}
          </p>
        </header>

        <div className="search-bar">
          <Search size={18} color="#007bff" className="search-icon" />
          <input
            type="text"
            placeholder="Buscar cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            disabled={loading || clientes.length === 0}
          />
        </div>

        <div className="table-card">
          {loading ? (
            <div className="state-container">
              <Loader2 className="spinner" size={32} color="#007bff" />
              <p>Cargando información del servidor...</p>
            </div>
          ) : selectedCliente && activeSubView ? (
            <div className="subview-wrapper">
              <button className="btn-regresar" onClick={handleRegresar}>
                <ArrowLeft size={16} style={{ marginRight: "6px" }} /> Regresar
              </button>

              <h3 className="subview-title">Detalle del Cliente</h3>

              <div className="selected-client-row">
                <div className="client-info">
                  <strong>
                    {selectedCliente.nombre}{" "}
                    {selectedCliente.verified && (
                      <BadgeCheck
                        size={18}
                        color="#007bff"
                        style={{ verticalAlign: "-3px", marginLeft: "4px" }}
                      />
                    )}
                  </strong>
                  <p>
                    <Mail
                      size={13}
                      color="#666"
                      style={{ verticalAlign: "-2px" }}
                    />{" "}
                    {selectedCliente.correo} •{" "}
                    <Phone
                      size={13}
                      color="#666"
                      style={{ verticalAlign: "-2px" }}
                    />{" "}
                    {selectedCliente.telefono}
                  </p>
                </div>
                <div className="event-info">
                  <strong>{selectedCliente.evento || "Sin evento"}</strong>
                  <p>
                    <Calendar
                      size={13}
                      color="#666"
                      style={{ verticalAlign: "-2px" }}
                    />{" "}
                    {selectedCliente.fechaEvento || "N/A"}
                  </p>
                </div>
                <div className="status-col">
                  <span
                    className={`status-badge badge-${selectedCliente.estado_cliente?.toLowerCase()}`}
                  >
                    {selectedCliente.estado_cliente}
                  </span>
                </div>
                <div className="payments-col">
                  <strong>
                    ${(selectedCliente.pagoActual || 0).toLocaleString()}
                  </strong>
                  <p>de ${(selectedCliente.pagoTotal || 0).toLocaleString()}</p>
                </div>
              </div>

              {activeSubView === "historial" && (
                <div className="detail-table-card gold-bg">
                  <h4>Historial</h4>
                  {selectedCliente.historialEventos &&
                  selectedCliente.historialEventos.length > 0 ? (
                    <table className="mini-table">
                      <thead>
                        <tr>
                          <th>Evento</th>
                          <th>Fecha</th>
                          <th>Estado</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedCliente.historialEventos.map((item, i) => (
                          <tr key={i}>
                            <td>{item.evento}</td>
                            <td>{item.fecha}</td>
                            <td>{item.estado}</td>
                            <td>${item.total?.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="no-data-text">
                      No hay eventos registrados en el historial.
                    </p>
                  )}
                </div>
              )}

              {activeSubView === "pagos" && (
                <div className="detail-table-card gold-bg">
                  <h4>Historial de Pagos</h4>
                  {selectedCliente.historialPagos &&
                  selectedCliente.historialPagos.length > 0 ? (
                    <table className="mini-table">
                      <thead>
                        <tr>
                          <th>Fecha</th>
                          <th>Concepto</th>
                          <th>Monto</th>
                          <th>Método</th>
                          <th>Estado</th>
                        </tr>
                      </thead>

                      <tbody>
                        {selectedCliente.historialPagos.map((pago) => (
                          <tr key={pago.id_pago}>
                            <td>
                              {new Date(pago.fecha_pago).toLocaleDateString()}
                            </td>

                            <td>{pago.concepto}</td>

                            <td>${Number(pago.monto).toLocaleString()}</td>

                            <td>{pago.metodo_pago}</td>

                            <td>{pago.estado_pago}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="no-data-text">
                      No hay pagos registrados para este cliente.
                    </p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <>
              <h3 className="card-title">Lista de Clientes</h3>

              {clientesFiltrados.length === 0 ? (
                <div className="state-container">
                  <Users size={40} color="#aaa" />
                  <h4>No hay clientes registrados</h4>
                  <p>
                    Los clientes que registres en el sistema o base de datos
                    aparecerán aquí.
                  </p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="clientes-table">
                    <thead>
                      <tr>
                        <th>Cliente</th>
                        <th>Evento</th>
                        <th>Estado</th>
                        <th>Pagos</th>
                        <th className="text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {clientesFiltrados.map((cliente) => (
                        <tr key={cliente.id_cliente}>
                          <td>
                            <div className="client-cell">
                              <span className="client-name">
                                {cliente.nombre} {cliente.apellidos}{" "}
                                {cliente.verified && (
                                  <BadgeCheck
                                    size={16}
                                    color="#007bff"
                                    style={{
                                      verticalAlign: "-2px",
                                      marginLeft: "4px",
                                    }}
                                  />
                                )}
                              </span>
                              <span className="client-details">
                                <Mail
                                  size={12}
                                  color="#777"
                                  style={{ verticalAlign: "-1px" }}
                                />{" "}
                                {cliente.correo} &nbsp;{" "}
                                <Phone
                                  size={12}
                                  color="#777"
                                  style={{ verticalAlign: "-1px" }}
                                />{" "}
                                {cliente.telefono}
                              </span>
                            </div>
                          </td>
                          <td>
                            <div className="event-cell">
                              <span className="event-name">
                                {cliente.total_eventos} eventos
                              </span>
                              <span className="event-date">
                                <Calendar size={12} color="#777" />
                                {cliente.fecha_registro
                                  ? new Date(
                                      cliente.fecha_registro,
                                    ).toLocaleDateString()
                                  : "N/A"}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span
                              className={`status-badge badge-${cliente.estado_cliente?.toLowerCase()}`}
                            >
                              {cliente.estado_cliente}
                            </span>
                          </td>
                          <td>
                            <div className="payments-cell">
                              <span className="current-payment">
                                ${(cliente.pagoActual || 0).toLocaleString()}
                              </span>
                              <span className="total-payment">
                                de ${(cliente.pagoTotal || 0).toLocaleString()}
                              </span>
                            </div>
                          </td>
                          <td className="text-right relative-cell">
                            <button
                              className="dots-btn"
                              onClick={() => toggleMenu(cliente.id_cliente)}
                            >
                              <MoreHorizontal size={18} color="#666" />
                            </button>

                            {activeMenuId === cliente.id_cliente && (
                              <div className="actions-dropdown">
                                <button onClick={() => cambiarEstado(cliente)}>
                                  Cambiar estado
                                </button>

                                <button
                                  onClick={() =>
                                    handleOpenSubView(cliente, "historial")
                                  }
                                >
                                  Historial
                                </button>
                                <button onClick={() => agregarPago(cliente)}>
                                  Agregar pago
                                </button>

                                <button
                                  onClick={() =>
                                    handleOpenSubView(cliente, "pagos")
                                  }
                                >
                                  Ver pagos
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {mostrarModalEstado && (
                    <div className="modal-overlay">
                      <div className="modal-estado">
                        <h3>Cambiar estado del cliente</h3>

                        <p>
                          <strong>
                            {clienteEstado?.nombre} {clienteEstado?.apellidos}
                          </strong>
                        </p>

                        <select
                          value={clienteEstado?.estado_cliente || "Activo"}
                          onChange={(e) =>
                            setClienteEstado({
                              ...clienteEstado,
                              estado_cliente: e.target.value,
                            })
                          }
                        >
                          <option value="Activo">Activo</option>
                          <option value="Inactivo">Inactivo</option>
                        </select>

                        <div className="modal-buttons">
                          <button onClick={() => setMostrarModalEstado(false)}>
                            Cancelar
                          </button>

                          <button onClick={guardarEstado}>Guardar</button>
                        </div>
                      </div>
                    </div>
                  )}
                  {mostrarModalPago && (
                    <div className="modal-overlay">
                      <div className="modal-estado">
                        <h3>Registrar pago</h3>

                        <p>
                          <strong>
                            {clientePago?.nombre} {clientePago?.apellidos}
                          </strong>
                        </p>

                        {eventosCliente.length > 1 && (
                          <select
                            value={nuevoPago.id_evento}
                            onChange={(e) =>
                              setNuevoPago({
                                ...nuevoPago,
                                id_evento: e.target.value,
                              })
                            }
                          >
                            <option value="">Selecciona el evento</option>

                            {eventosCliente.map((evento) => (
                              <option
                                key={evento.id_evento}
                                value={evento.id_evento}
                              >
                                {evento.nombre_paquete} -{" "}
                                {new Date(
                                  evento.fecha_evento,
                                ).toLocaleDateString()}
                              </option>
                            ))}
                          </select>
                        )}
                        <input
                          type="number"
                          placeholder="Monto"
                          value={nuevoPago.monto}
                          onChange={(e) =>
                            setNuevoPago({
                              ...nuevoPago,
                              monto: e.target.value,
                            })
                          }
                        />

                        <select
                          value={nuevoPago.metodo_pago}
                          onChange={(e) =>
                            setNuevoPago({
                              ...nuevoPago,
                              metodo_pago: e.target.value,
                            })
                          }
                        >
                          <option>Transferencia</option>
                          <option>Efectivo</option>
                          <option>Tarjeta</option>
                        </select>

                        <input
                          type="text"
                          placeholder="Concepto"
                          value={nuevoPago.concepto}
                          onChange={(e) =>
                            setNuevoPago({
                              ...nuevoPago,
                              concepto: e.target.value,
                            })
                          }
                        />

                        <input
                          type="text"
                          placeholder="Referencia"
                          value={nuevoPago.referencia_pago}
                          onChange={(e) =>
                            setNuevoPago({
                              ...nuevoPago,
                              referencia_pago: e.target.value,
                            })
                          }
                        />

                        <div className="modal-buttons">
                          <button onClick={() => setMostrarModalPago(false)}>
                            Cancelar
                          </button>

                          <button onClick={guardarPago}>Guardar pago</button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

