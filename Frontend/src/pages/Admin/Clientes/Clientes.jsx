import React, { useState } from "react";
import "./Clientes.css";
import Sidebar from "../../../components/Sidebar/Sidebar";

const CLIENTES_DATA = [
  {
    id: 1,
    nombre: "Juan Pérez",
    email: "juan@email.com",
    telefono: "33 1234 5678",
    evento: "Boda",
    fechaEvento: "15 Mar 2025",
    estado: "Contratado",
    pagoActual: 49250,
    pagoTotal: 98500,
    historialEventos: [
      {
        evento: "Boda",
        fecha: "15/MAR/2025",
        estado: "Confirmado - 50%",
        total: 98500,
      },
    ],
    historialPagos: [
      {
        fecha: "10/ENE/2025",
        concepto: "Anticipo - 50%",
        monto: 49250,
        metodo: "Transferencia",
        estado: "Confirmado",
      },
    ],
  },
  {
    id: 2,
    nombre: "Carlos Rodríguez",
    email: "carlos@email.com",
    telefono: "55 8765 4321",
    evento: "Corporativo",
    fechaEvento: "18 Mar 2025",
    estado: "Contratado",
    pagoActual: 25000,
    pagoTotal: 45000,
    historialEventos: [
      {
        evento: "Corporativo",
        fecha: "18/MAR/2025",
        estado: "Confirmado",
        total: 45000,
      },
    ],
    historialPagos: [
      {
        fecha: "15/FEB/2025",
        concepto: "Anticipo",
        monto: 25000,
        metodo: "Transferencia",
        estado: "Confirmado",
      },
    ],
  },
  {
    id: 3,
    nombre: "Ana López",
    email: "ana@email.com",
    telefono: "55 1111 2222",
    evento: "XV Años",
    fechaEvento: "22 Mar 2025",
    estado: "Pendiente",
    pagoActual: 0,
    pagoTotal: 125000,
    historialEventos: [
      {
        evento: "XV Años",
        fecha: "22/MAR/2025",
        estado: "Cotización",
        total: 125000,
      },
    ],
    historialPagos: [],
  },
  {
    id: 4,
    nombre: "Roberto Sánchez",
    email: "roberto@email.com",
    telefono: "55 3333 4444",
    evento: "Cumpleaños",
    fechaEvento: "25 Mar 2025",
    estado: "Completado",
    pagoActual: 32000,
    pagoTotal: 32000,
    verified: true,
    historialEventos: [
      {
        evento: "Cumpleaños",
        fecha: "25/MAR/2025",
        estado: "Completado - 100%",
        total: 32000,
      },
      {
        evento: "Boda",
        fecha: "12/ABR/2024",
        estado: "Completado - 100%",
        total: 48500,
      },
      {
        evento: "XV Años",
        fecha: "15/FEB/2023",
        estado: "Completado - 100%",
        total: 35000,
      },
      {
        evento: "Cumpleaños",
        fecha: "07/ENE/2023",
        estado: "Completado - 100%",
        total: 28000,
      },
    ],
    historialPagos: [
      {
        fecha: "23/ENE/2025",
        concepto: "Anticipo - 50%",
        monto: 16000,
        metodo: "Transferencia",
        estado: "Confirmado",
      },
      {
        fecha: "12/FEB/2025",
        concepto: "Anticipo - 30%",
        monto: 9600,
        metodo: "Transferencia",
        estado: "Confirmado",
      },
      {
        fecha: "12/FEB/2025",
        concepto: "Anticipo - 15%",
        monto: 4800,
        metodo: "Transferencia",
        estado: "Confirmado",
      },
      {
        fecha: "24/MAR/2025",
        concepto: "Anticipo - 5%",
        monto: 1600,
        metodo: "Transferencia",
        estado: "Confirmado",
      },
    ],
  },
];

export default function Clientes() {
  const [activarMenu, setActivarMenu] = useState("cliente");

  const [searchTerm, setSearchTerm] = useState("");
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [selectedCliente, setSelectedCliente] = useState(null);
  const [activeSubView, setActiveSubView] = useState(null);

  const clientesFiltrados = CLIENTES_DATA.filter(
    (c) =>
      c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase()),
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
      <div className="clientes-container">
        <header className="clientes-header">
          <h1>Gestión de Clientes</h1>
          <p className="subtitle">
            {clientesFiltrados.length} Clientes registrados
          </p>
        </header>

        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Buscar cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="table-card">
          {selectedCliente && activeSubView ? (
            <div className="subview-wrapper">
              <button className="btn-regresar" onClick={handleRegresar}>
                ← Regresar
              </button>

              <h3 className="subview-title">Lista de Clientes</h3>

              <div className="selected-client-row">
                <div className="client-info">
                  <strong>
                    {selectedCliente.nombre}{" "}
                    {selectedCliente.verified && (
                      <span className="blue-check">✔</span>
                    )}
                  </strong>
                  <p>
                    {selectedCliente.email} • 📱 {selectedCliente.telefono}
                  </p>
                </div>
                <div className="event-info">
                  <strong>{selectedCliente.evento}</strong>
                  <p>📅 {selectedCliente.fechaEvento}</p>
                </div>
                <div className="status-col">
                  <span
                    className={`status-badge badge-${selectedCliente.estado.toLowerCase()}`}
                  >
                    {selectedCliente.estado}
                  </span>
                </div>
                <div className="payments-col">
                  <strong>
                    ${selectedCliente.pagoActual.toLocaleString()}
                  </strong>
                  <p>de ${selectedCliente.pagoTotal.toLocaleString()}</p>
                </div>
              </div>

              {activeSubView === "historial" && (
                <div className="detail-table-card gold-bg">
                  <h4>Historial</h4>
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
                          <td>${item.total.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeSubView === "pagos" && (
                <div className="detail-table-card gold-bg">
                  <h4>Historial del Pagos</h4>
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
                          <td>${pago.monto.toLocaleString()}</td>
                          <td>{pago.metodo}</td>
                          <td>{pago.estado}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <>
              <h3 className="card-title">Lista de Clientes</h3>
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
                      <tr key={cliente.id}>
                        <td>
                          <div className="client-cell">
                            <span className="client-name">
                              {cliente.nombre}{" "}
                              {cliente.verified && (
                                <span className="blue-check">✔</span>
                              )}
                            </span>
                            <span className="client-details">
                              ✉ {cliente.email} &nbsp; 📱 {cliente.telefono}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="event-cell">
                            <span className="event-name">{cliente.evento}</span>
                            <span className="event-date">
                              📅 {cliente.fechaEvento}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span
                            className={`status-badge badge-${cliente.estado.toLowerCase()}`}
                          >
                            {cliente.estado}
                          </span>
                        </td>
                        <td>
                          <div className="payments-cell">
                            <span className="current-payment">
                              ${cliente.pagoActual.toLocaleString()}
                            </span>
                            <span className="total-payment">
                              de ${cliente.pagoTotal.toLocaleString()}
                            </span>
                          </div>
                        </td>
                        <td className="text-right relative-cell">
                          <button
                            className="dots-btn"
                            onClick={() => toggleMenu(cliente.id)}
                          >
                            •••
                          </button>

                          {activeMenuId === cliente.id && (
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
            </>
          )}
        </div>
      </div>
    </div>
  );
}
