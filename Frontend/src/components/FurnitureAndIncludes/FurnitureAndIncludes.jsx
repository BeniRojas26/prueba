import React, { useState } from "react";
import "./FurnitureAndIncludes.css";

// Datos de la sección "Qué incluye nuestro servicio"
const INCLUDES_DATA = [
  {
    id: 1,
    title: "Bartenders profesionales",
    image:
      "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 2,
    title: "Garnituras y frescos",
    image:
      "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 3,
    title: "Cristalería premium",
    image:
      "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 4,
    title: "Insumos para tus cócteles",
    image:
      "https://images.unsplash.com/photo-1527061011665-3652c757a4d4?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 5,
    title: "Cócteles ilimitados",
    image:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 6,
    title: "Hielos premium",
    image:
      "https://images.unsplash.com/photo-1499638673689-79a0b5115d87?auto=format&fit=crop&q=80&w=400",
  },
];

// Datos del catálogo de mobiliario
const FURNITURE_DATA = [
  {
    id: 1,
    name: "Barra Oasis",
    tag: "SUJETO A DISPONIBILIDAD",
    description:
      "Sofisticada estación de coctelería diseñada para brindar una experiencia única, actual y memorable en eventos especiales.",
    capacity: "Ideal para 20 a 70 personas",
    image:
      "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: 2,
    name: "Barra Oasis XL",
    tag: "SUJETO A DISPONIBILIDAD",
    description:
      "Elegante barra modular de diseño vanguardista, ideal para elevar la experiencia de tu evento con estilo y funcionalidad.",
    capacity: "Ideal para 100 personas",
    image:
      "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: 3,
    name: "Carrito Nomad",
    tag: "SIEMPRE DISPONIBLE",
    description:
      "Carrito móvil versátil y compacto, perfecto para eventos al aire libre, bodas, jardines y espacios que necesitan coctelería móvil con estilo.",
    capacity: "Ideal para 25 a 60 personas",
    image:
      "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&q=80&w=800",
  },
];

// Iconos SVG
const WineGlassIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#B89357"
    strokeWidth="1.5"
  >
    <path d="M8 22h8M12 15v7M6 3h12l-1 8a5 5 0 0 1-5 4h0a5 5 0 0 1-5-4Z" />
  </svg>
);

const UsersIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
  >
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="m15 18-6-6 6-6" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="m9 18 6-6-6-6" />
  </svg>
);

export default function FurnitureAndIncludes({ onSeeMore }) {
  const [currentIndex, setCurrentIndex] = useState(1); // Muestra el segundo elemento (centro) de inicio

  const handlePrev = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? FURNITURE_DATA.length - 1 : prev - 1,
    );
  };

  const handleNext = () => {
    setCurrentIndex((prev) =>
      prev === FURNITURE_DATA.length - 1 ? 0 : prev + 1,
    );
  };

  return (
    <div className="section-wrapper">
      {/* 1. SECCIÓN: ¿QUÉ INCLUYE NUESTRO SERVICIO? */}
      <section className="includes-section">
        <div className="includes-container">
          <header className="includes-header">
            <h2>¿Qué incluye nuestro servicio?</h2>
            <p>
              Todo lo necesario para crear una experiencia premium en tu evento.
            </p>
          </header>

          <div className="includes-grid">
            {INCLUDES_DATA.map((item) => (
              <div className="include-card" key={item.id}>
                <div className="include-image-wrapper">
                  <img src={item.image} alt={item.title} />
                </div>
                <div className="include-info">
                  <h3>{item.title}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. SECCIÓN: NUESTRO MOBILIARIO */}
      <section className="furniture-section" id="mobiliario">
        <div className="furniture-container">
          <header className="furniture-header">
            <div className="furniture-icon">
              <WineGlassIcon />
            </div>
            <h2>NUESTRO MOBILIARIO</h2>
            <div className="cat-divider">
              <span className="line" />
              <span className="cat-text">catálogo</span>
              <span className="line" />
            </div>
          </header>

          {/* Carrusel */}
          <div className="carousel-wrapper">
            <button
              className="nav-arrow left"
              onClick={handlePrev}
              aria-label="Anterior"
            >
              <ChevronLeftIcon />
            </button>

            <div className="carousel-cards-container">
              {FURNITURE_DATA.map((item, index) => {
                let positionClass = "side-card";
                if (index === currentIndex) {
                  positionClass = "active-card";
                }

                return (
                  <article
                    key={item.id}
                    className={`furniture-card ${positionClass}`}
                    onClick={() => setCurrentIndex(index)}
                  >
                    <div className="card-image-col">
                      <img src={item.image} alt={item.name} />
                    </div>
                    <div className="card-content-col">
                      <h3>{item.name}</h3>
                      <span className="availability-tag">{item.tag}</span>
                      <p className="description">{item.description}</p>

                      <div className="capacity-info">
                        <UsersIcon />
                        <span>{item.capacity}</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <button
              className="nav-arrow right"
              onClick={handleNext}
              aria-label="Siguiente"
            >
              <ChevronRightIcon />
            </button>
          </div>

          {/* Indicadores / Puntos */}
          <div className="carousel-dots">
            {FURNITURE_DATA.map((_, idx) => (
              <button
                key={idx}
                className={`dot ${idx === currentIndex ? "active" : ""}`}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Ir al ítem ${idx + 1}`}
              />
            ))}
          </div>

          {/* Botón Ver Más */}
          <div className="furniture-action">
            <button className="btn-see-more" onClick={onSeeMore}>
              VER MÁS <span>→</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
