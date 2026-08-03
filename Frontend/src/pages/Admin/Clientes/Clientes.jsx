import React, { useState, useEffect } from "react";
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
  const [activarMenu, setActivarMenu] = useState("clientes");
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [selectedCliente, setSelectedCliente] = useState(null);
  const [activeSubView, setActiveSubView] = useState(null);

  // Petición a la base de datos / backend
  useEffect(() => {
    const fetchClientes = async () => {
      try {
        setLoading(true);
        // Sustituye esta URL por tu endpoint real (ej. 'http://localhost:5000/api/clientes')
        const token = localStorage.getItem("token");

        const response = await fetch("http://localhost:4000/clientes", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("No se pudieron obtener los clientes.");
        }

        const data = await response.json();
        setClientes(data);
      } catch (err) {
        console.warn(
          "API en desarrollo. Inicializando con lista vacía:",
          err.message,
        );
        setError(err.message);
        setClientes([]); // Mantiene la lista vacía mientras se desarrolla la API
      } finally {
        setLoading(false);
      }
    };

    fetchClientes();
  }, []);

  const clientesFiltrados = clientes.filter(
    (c) =>
      c.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.apellidos?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.correo?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const toggleMenu = (id) => {
    setActiveMenuId(activeMenuId === id ? null : id);
  };

  const handleOpenSubView = (cliente, type) => {
    setSelectedCliente(cliente);
    setActiveSubView(type);
    setActiveMenuId(null);
  };

  const handleRegresar = () => {
    setSelectedCliente(null);
    setActiveSubView(null);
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
                    {selectedCliente.email} •{" "}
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
                    className={`status-badge badge-${(selectedCliente.estado || "pendiente").toLowerCase()}`}
                  >
                    {selectedCliente.estado || "Pendiente"}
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
                        {selectedCliente.historialPagos.map((pago, i) => (
                          <tr key={i}>
                            <td>{pago.fecha}</td>
                            <td>{pago.concepto}</td>
                            <td>${pago.monto?.toLocaleString()}</td>
                            <td>{pago.metodo}</td>
                            <td>{pago.estado}</td>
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
                                {cliente.nombre} {cliente.apellido}{" "}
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
                                {cliente.evento || "Sin asignar"}
                              </span>
                              <span className="event-date">
                                <Calendar
                                  size={12}
                                  color="#777"
                                  style={{
                                    verticalAlign: "-1px",
                                    marginRight: "3px",
                                  }}
                                />
                                {cliente.fechaEvento || "N/A"}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span
                              className={`status-badge badge-${(cliente.estado || "pendiente").toLowerCase()}`}
                            >
                              {cliente.estado || "Pendiente"}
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
                                <button
                                  onClick={() =>
                                    handleOpenSubView(cliente, "historial")
                                  }
                                >
                                  Historial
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
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
