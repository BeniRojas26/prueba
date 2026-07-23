import React, { useState } from "react";
import "./Paquetes.css";
import Sidebar from "../../../components/Sidebar/Sidebar";

const INITIAL_PAQUETES = [
  {
    id: 1,
    nombre: "Básico",
    descripcion: "Perfecto para eventos íntimos y reuniones pequeñas",
    precioMin: null,
    precioMax: null,
    incluye: [
      "2 tipos de cocteles",
      "1 bartender profesional",
      "Cristaleria básica",
      "Hielo incluido",
      "Setup básico",
    ],
    colorClass: "card-basico",
  },
  {
    id: 2,
    nombre: "Medium",
    descripcion: "Ideal para eventos corporativos y celebraciones medianas",
    precioMin: null,
    precioMax: null,
    incluye: [
      "4 tipos de cocteles",
      "2 bartender profesional",
      "Cristaleria premium",
      "Hielo premium",
      "Setup elegante",
      "Mobiliarios básico incluido",
    ],
    colorClass: "card-medium",
  },
  {
    id: 3,
    nombre: "Premium",
    descripcion: "La experiencia completa para bodas y eventos de lujo",
    precioMin: null,
    precioMax: null,
    incluye: [
      "6 tipos de cocteles",
      "3 bartender profesional",
      "Cristaleria de lujo",
      "Hielo artesanal",
      "Setup premium con iluminación",
      "Mobiliarios completo incluido",
      "Cocteles personalizados",
    ],
    colorClass: "card-premium",
  },
  {
    id: 4,
    nombre: "Diamante",
    descripcion: "Ideal para eventos corporativos y celebraciones medianas",
    precioMin: null,
    precioMax: null,
    incluye: [
      "4 tipos de cocteles",
      "2 bartender profesional",
      "Cristaleria premium",
      "Hielo premium",
      "Setup elegante",
      "Mobiliarios básico incluido",
    ],
    colorClass: "card-diamante",
  },
];

export default function Paquetes() {
  const [activarMenu, setActivarMenu] = useState("paquetes");

  const [paquetes, setPaquetes] = useState(INITIAL_PAQUETES);

  const handleDelete = (id) => {
    if (window.confirm("¿Deseas eliminar este paquete?")) {
      setPaquetes(paquetes.filter((p) => p.id !== id));
    }
  };

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />
      <div className="paquetes-container">
        {/* HEADER */}
        <header className="paquetes-header">
          <h1>Paquetes</h1>
          <p className="subtitle">Gestión de paquetes de servicio</p>
        </header>

        {/* KPIS SUPERIORES */}
        <div className="paquetes-kpis-grid">
          <div className="kpi-card-p">
            <span className="kpi-icon-p">📦</span>
            <div className="kpi-text-p">
              <h2>6</h2>
              <p>Total de paquetes</p>
            </div>
          </div>

          <div className="kpi-card-p">
            <span className="kpi-icon-p">📦</span>
            <div className="kpi-text-p">
              <h2>5</h2>
              <p>Paquetes activos</p>
            </div>
          </div>

          <div className="kpi-card-p">
            <span className="kpi-icon-p">👑</span>
            <div className="kpi-text-p">
              <h2>Premium</h2>
              <p>Más vendido</p>
            </div>
          </div>
        </div>

        {/* GRID DE PAQUETES */}
        <div className="paquetes-grid">
          {paquetes.map((paquete) => (
            <div
              key={paquete.id}
              className={`paquete-card ${paquete.colorClass}`}
            >
              <div className="paquete-content">
                <h2 className="paquete-title">{paquete.nombre}</h2>
                <p className="paquete-description">{paquete.descripcion}</p>

                <div className="paquete-price-block">
                  <span className="dollar-symbol">$</span>
                  <span className="price-label">
                    Min: {paquete.precioMin ? `$${paquete.precioMin}` : ""}
                  </span>
                  <span className="price-label">
                    Max: {paquete.precioMax ? `$${paquete.precioMax}` : ""}
                  </span>
                </div>

                <div className="paquete-includes">
                  <p className="includes-title">Incluye:</p>
                  <ul>
                    {paquete.incluye.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="paquete-actions">
                <button className="icon-action-btn" title="Editar">
                  ✏️
                </button>
                <button
                  className="icon-action-btn"
                  title="Eliminar"
                  onClick={() => handleDelete(paquete.id)}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
