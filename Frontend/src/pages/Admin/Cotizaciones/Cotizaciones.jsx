import React, { useState } from "react";
import "./Cotizaciones.css";
import Sidebar from "../../../components/Sidebar/Sidebar";

const COTIZACIONES_DATA = [
  {
    id: 1,
    cliente: "Juan Pérez",
    verified: false,
    email: "juan@gmail.com",
    telefono: "33 1234 5678",
    evento: "Boda",
    fechaEvento: "2025-04-15",
    personas: 150,
    paquete: "Premium - 6hrs",
    paqueteBadge: "Premium",
    estado: "Pendiente",
    monto: 98500,
    fechaCreada: "2025-03-01",
    cardStyle: "gold",
  },
  {
    id: 2,
    cliente: "Diego Hernández",
    verified: false,
    email: "diego@gmail.com",
    telefono: "33 2345 6789",
    evento: "Corporativo",
    fechaEvento: "2025-04-20",
    personas: 80,
    paquete: "Medium - 4hrs",
    paqueteBadge: "Medium",
    estado: "Contratado",
    monto: 45000,
    fechaCreada: "2025-02-19",
    cardStyle: "gray",
  },
  {
    id: 3,
    cliente: "Sofía Ramírez",
    verified: false,
    email: "sofia@gmail.com",
    telefono: "33 3456 7890",
    evento: "XV Años",
    fechaEvento: "2025-05-10",
    personas: 200,
    paquete: "Premium - 6hrs",
    paqueteBadge: "Premium",
    estado: "Pendiente",
    monto: 125000,
    fechaCreada: "2025-02-27",
    cardStyle: "gold",
  },
  {
    id: 4,
    cliente: "Carmen Vega",
    verified: false,
    email: "carmen@gmail.com",
    telefono: "33 5678 9012",
    evento: "Boda",
    fechaEvento: "2025-06-20",
    personas: 180,
    paquete: "Premium - 7hrs",
    paqueteBadge: "Premium",
    estado: "Rechazada",
    monto: 115000,
    fechaCreada: "2025-02-28",
    cardStyle: "gold-dark",
  },
  {
    id: 5,
    cliente: "Roberto Sánchez",
    verified: true,
    email: "roberto@gmail.com",
    telefono: "33 5678 9012",
    evento: "Boda",
    fechaEvento: "2025-06-20",
    personas: 180,
    paquete: "Diamante - 7hrs",
    paqueteBadge: "Diamante",
    estado: "Pendiente",
    monto: 115000,
    fechaCreada: "2025-02-28",
    cardStyle: "blue",
  },
];

export default function Cotizaciones() {
  const [activarMenu, setActivarMenu] = useState("eventos");

  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("Todas (5)");
  const [showModal, setShowModal] = useState(false);
  const [selectedClientModal, setSelectedClientModal] = useState(null);

  // Filtrado por buscador y tabs
  const cotizacionesFiltradas = COTIZACIONES_DATA.filter((item) => {
    const matchesSearch =
      item.cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    if (activeTab.includes("Nuevas")) return item.estado === "Pendiente";
    if (activeTab.includes("Contratados")) return item.estado === "Contratado";
    if (activeTab.includes("Rechazadas")) return item.estado === "Rechazada";
    return true;
  });

  const handleOpenModal = (item) => {
    setSelectedClientModal(item);
    setShowModal(true);
  };

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />

      <div className="cotizaciones-container">
        <header className="cotizaciones-header">
          <h1>Cotizaciones</h1>
          <p className="subtitle">Gestión de solicitudes de cotización</p>
        </header>

        {/* TARJETAS DE KPIS SUPERIORES */}
        <div className="kpis-grid">
          <div className="kpi-card-c">
            <div className="kpi-icon-c icon-brown">📄</div>
            <div className="kpi-text-c">
              <h2>4</h2>
              <p>Total</p>
            </div>
          </div>

          <div className="kpi-card-c">
            <div className="kpi-icon-c icon-yellow">⏱️</div>
            <div className="kpi-text-c">
              <h2>2</h2>
              <p>Nuevas cotizaciones</p>
            </div>
          </div>

          <div className="kpi-card-c">
            <div className="kpi-icon-c icon-green">✔</div>
            <div className="kpi-text-c">
              <h2>1</h2>
              <p>Contratados</p>
            </div>
          </div>

          <div className="kpi-card-c">
            <div className="kpi-icon-c icon-gray">$</div>
            <div className="kpi-text-c">
              <h2>$268,500</h2>
              <p>Valor contratado</p>
            </div>
          </div>
        </div>

        {/* CONTENEDOR PRINCIPAL */}
        <div className="main-cotizaciones-card">
          <div className="top-filter-bar">
            <h3>Lista de Cotizaciones</h3>

            <div className="filters-right">
              <select className="select-dropdown">
                <option>2025</option>
                <option>2026</option>
              </select>
              <select className="select-dropdown">
                <option>Agosto</option>
                <option>Septiembre</option>
              </select>

              <div className="tabs-group">
                {[
                  "Todas (5)",
                  "Nuevas (2)",
                  "Contratados (1)",
                  "Rechazadas",
                ].map((tab) => (
                  <button
                    key={tab}
                    className={`tab-btn ${activeTab === tab ? "active" : ""}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* BUSCADOR */}
          <div className="search-input-wrapper">
            <span className="search-icon-c">🔍</span>
            <input
              type="text"
              placeholder="Buscar por cliente o email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* LISTA DE TARJETAS DE COTIZACIÓN */}
          <div className="cotizaciones-list">
            {cotizacionesFiltradas.map((item) => (
              <div
                key={item.id}
                className={`cotizacion-card card-${item.cardStyle}`}
              >
                <div className="card-info-side">
                  <div className="client-header-line">
                    <span className="client-name-title">
                      {item.cliente}{" "}
                      {item.verified && <span className="blue-check">✔</span>}
                    </span>
                    <span
                      className={`status-tag tag-${item.estado.toLowerCase()}`}
                    >
                      {item.estado}
                    </span>
                    <span
                      className={`package-tag pkg-${item.paqueteBadge.toLowerCase()}`}
                    >
                      {item.paqueteBadge} 💎
                    </span>
                  </div>

                  <p className="client-contact">
                    {item.email} | {item.telefono}
                  </p>

                  <div className="event-details-row">
                    <span>📋 {item.evento}</span>
                    <span>📅 {item.fechaEvento}</span>
                    <span>👥 {item.personas} Personas</span>
                    <span>{item.paquete}</span>
                  </div>
                </div>

                <div className="card-actions-side">
                  <div className="price-box">
                    <span className="price-amount">
                      ${item.monto.toLocaleString()}
                    </span>
                    <span className="creation-date">
                      Creada: {item.fechaCreada}
                    </span>
                  </div>

                  <div className="buttons-row">
                    <button className="action-circle-btn">👁️</button>

                    {item.estado === "Pendiente" && !item.verified && (
                      <>
                        <button
                          className="btn-crear-cuenta"
                          onClick={() => handleOpenModal(item)}
                        >
                          Crear cuenta
                        </button>
                        <button className="btn-cancel-red">✕</button>
                      </>
                    )}

                    {item.verified && (
                      <>
                        <button className="btn-check-green">✔</button>
                        <button className="btn-cancel-red">✕</button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* MODAL CREAR CUENTA */}
        {showModal && selectedClientModal && (
          <div className="modal-overlay">
            <div className="modal-box">
              <h3>Crear cuenta</h3>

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
                  NOTA: El usuario y la contraseña se generarán automáticamente
                  al crear la cuenta
                </p>
              </div>

              <div className="checkbox-group">
                <label>
                  <input type="checkbox" defaultChecked /> Enviar credenciales
                  por correo electrónico.
                </label>
                <label>
                  <input type="checkbox" /> Preparar para WhatsApp.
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
                  onClick={() => setShowModal(false)}
                >
                  Crear cuenta
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
