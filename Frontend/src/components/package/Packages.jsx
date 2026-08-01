import { useState, useEffect } from "react";
import "./Packages.css";
import api from "../../../src/api/axios.js";

// Orden de jerarquía deseado
const ORDEN_JERARQUIA = {
  "Básico": 1,
  "Medium": 2,
  "Premium": 3,
  "Diamante": 4
};

// SVG Icons
const SparklesIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>
  </svg>
);

const ArrowRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

export default function Packages({ onSelectPackage }) {
  const [packagesList, setPackagesList] = useState([]);

  // Cargar y ordenar los paquetes desde la base de datos al montar el componente
  useEffect(() => {
    const cargarPaquetesPublicos = async () => {
      try {
        const response = await api.get("/paquetes");
        
        // Ordenar los paquetes del Básico al Diamante usando la jerarquía
        const paquetesOrdenados = response.data.sort((a, b) => {
          const ordenA = ORDEN_JERARQUIA[a.nombre_paquete] || 99;
          const ordenB = ORDEN_JERARQUIA[b.nombre_paquete] || 99;
          return ordenA - ordenB;
        });

        setPackagesList(paquetesOrdenados);
      } catch (error) {
        console.error("Error al cargar los paquetes públicos:", error);
      }
    };

    cargarPaquetesPublicos();
  }, []);

  const handleSelect = (pkg) => {
    if (onSelectPackage) {
      onSelectPackage(pkg);
    }
  };

  return (
    <section className="packages-section" id="calidades">
      <div className="packages-container">
        
        {/* ENCABEZADO DE SECCIÓN */}
        <header className="packages-header">
          <span className="packages-subtitle">CALIDADES</span>
          <h2 className="packages-title">
            Planes de Coctelería
          </h2>
          <p className="packages-description">
            Diseñados para adaptarse al estilo, presupuesto y número de invitados de tu evento.
          </p>
        </header>

        {/* TARJETAS DE PAQUETES */}
        <div className="packages-grid">
          {packagesList.map((item) => {
            const isPopular = item.nombre_paquete === "Premium";
            
            return (
              <article 
                key={item.id_paquete || item.name}
                className={`package-card ${isPopular ? "popular" : ""}`}
                style={{ backgroundColor: item.color_tarjeta }}
              >
                {isPopular && (
                  <div className="popular-badge">
                    <SparklesIcon />
                    <span>MÁS POPULAR</span>
                  </div>
                )}

                <div className="card-body">
                  <h3 className="package-name">{item.nombre_paquete}</h3>

                  <div className="price-container">
                    <span className="price-prefix">DESDE</span>
                    <div className="price-value">
                      <span className="currency">$</span>
                      <span className="amount">{item.precio_base}</span>
                    </div>
                    <span className="price-suffix">/ PAX</span>
                  </div>

                  <p className="package-card-desc" style={{ fontSize: "12px", margin: "10px 0", opacity: 0.9 }}>
                    {item.descripcion}
                  </p>

                  <button 
                    className={`btn-package ${isPopular ? "btn-popular" : ""}`}
                    onClick={() => handleSelect(item)}
                  >
                    <span>{isPopular ? "LO QUIERO" : "COTIZAR AHORA"}</span>
                    <ArrowRightIcon />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

      </div>
    </section>
  );
}