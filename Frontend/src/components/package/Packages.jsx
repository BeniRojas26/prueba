import React from "react";
import "./Packages.css";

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

const DEFAULT_PACKAGES = [
  {
    id: "basico",
    name: "Básico",
    price: "54",
    button: "COTIZAR AHORA",
  },
  {
    id: "medium",
    name: "Medium",
    price: "75",
    button: "COTIZAR AHORA",
  },
  {
    id: "premium",
    name: "Premium",
    price: "111",
    button: "LO QUIERO",
    popular: true,
  },
  {
    id: "diamante",
    name: "Diamante",
    price: "150",
    button: "COTIZAR AHORA",
  },
  {
    id: "tailor-made",
    name: "Tailor-made",
    custom: true,
    button: "CONTACTAR",
  },
];

export default function Packages({ packages = DEFAULT_PACKAGES, onSelectPackage }) {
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
          {packages.map((item) => (
            <article 
              key={item.id || item.name}
              className={`package-card ${item.popular ? "popular" : ""} ${item.custom ? "custom-card" : ""}`}
            >
              {item.popular && (
                <div className="popular-badge">
                  <SparklesIcon />
                  <span>MÁS POPULAR</span>
                </div>
              )}

              <div className="card-body">
                <h3 className="package-name">{item.name}</h3>

                {item.custom ? (
                  <div className="price-container custom-price">
                    <p className="custom-text">
                      Personaliza tu servicio a la medida
                    </p>
                  </div>
                ) : (
                  <div className="price-container">
                    <span className="price-prefix">DESDE</span>
                    <div className="price-value">
                      <span className="currency">$</span>
                      <span className="amount">{item.price}</span>
                    </div>
                    <span className="price-suffix">/ PAX</span>
                  </div>
                )}

                <button 
                  className={`btn-package ${item.popular ? "btn-popular" : ""}`}
                  onClick={() => handleSelect(item)}
                >
                  <span>{item.button}</span>
                  <ArrowRightIcon />
                </button>
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
}