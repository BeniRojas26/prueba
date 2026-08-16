import { useState, useEffect } from "react";
import "./Packages.css";
import api from "../../../src/api/axios.js";
import { API_URL } from "../../api/config";

// Orden de jerarquía deseado
const ORDEN_JERARQUIA = {
  Básico: 1,
  Medium: 2,
  Premium: 3,
  Diamante: 4,
};

// SVG Icons
const SparklesIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

export default function Packages() {
  const [packagesList, setPackagesList] = useState([]);

  // Cargar y ordenar los paquetes desde la base de datos al montar el componente
  useEffect(() => {
    const cargarPaquetesPublicos = async () => {
      try {
        const response = await api.get("/paquetes");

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

  return (
    <section className="packages-section" id="calidades">
      <div className="packages-container">
        {/* ENCABEZADO DE SECCIÓN */}
        <header className="packages-header">
          <span className="packages-subtitle">CALIDADES</span>
          <h2 className="packages-title">Planes de Coctelería</h2>
          <p className="packages-description">
            Diseñados para adaptarse al estilo, presupuesto y número de
            invitados de tu evento.
          </p>
        </header>

        {/* TARJETAS DE PAQUETES */}
        <div className="packages-grid">
          {packagesList.map((item) => {
            const isPopular = item.nombre_paquete === "Premium";

            return (
              <article
                key={item.id_paquete}
                className={`package-card ${isPopular ? "popular" : ""}`}
              >
                {isPopular && (
                  <div className="popular-badge">
                    <SparklesIcon />
                    <span>MÁS POPULAR</span>
                  </div>
                )}

                <div className="package-image">
                  <img
                    src={
                      item.imagen
                        ? `${API_URL}${item.imagen}`
                        : "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=800"
                    }
                    alt={item.nombre_paquete}
                  />
                </div>

                <div className="card-body">
                  <h3 className="package-name">{item.nombre_paquete}</h3>

                  <p className="package-card-desc">{item.descripcion}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
