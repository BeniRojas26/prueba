import { useState, useEffect } from "react";
import "./FurnitureAndIncludes.css";
import api from "../../api/axios"; // Ajusta la ruta a tu archivo axios si es necesario

const BACKEND_URL = "https://barfest-backend-production.up.railway.app";

const getImageUrl = (imageUrl) => {
  if (!imageUrl) return "";

  if (/^(https?:\/\/|data:|blob:)/i.test(imageUrl)) {
    return imageUrl;
  }

  return `${BACKEND_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
};

// Datos de la sección "Qué incluye nuestro servicio"
const INCLUDES_DATA = [
  {
    id: 1,
    title: "Bartenders profesionales",
  },
  {
    id: 2,
    title: "Garnituras y frescos",
  },
  {
    id: 3,
    title: "Cristalería premium",
  },
  {
    id: 4,
    title: "Insumos para tus cócteles",
  },
  {
    id: 5,
    title: "Cócteles ilimitados",
  },
  {
    id: 6,
    title: "Hielos premium",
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
  },
  {
    id: 2,
    name: "Barra Oasis XL",
    tag: "SUJETO A DISPONIBILIDAD",
    description:
      "Elegante barra modular de diseño vanguardista, ideal para elevar la experiencia de tu evento con estilo y funcionalidad.",
    capacity: "Ideal para 100 personas",
  },
  {
    id: 3,
    name: "Carrito Nomad",
    tag: "SIEMPRE DISPONIBLE",
    description:
      "Carrito móvil versátil y compacto, perfecto para eventos al aire libre, bodas, jardines y espacios que necesitan coctelería móvil con estilo.",
    capacity: "Ideal para 25 a 60 personas",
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
    <path d="M22 21v-2a4 4 0 0 1-3-3.87" />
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
  const [currentIndex, setCurrentIndex] = useState(1);
  const [includesIndex, setIncludesIndex] = useState(0);
  const [includesData, setIncludesData] = useState([]);
  const [furnitureData, setFurnitureData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLandingContent = async () => {
      try {
        const [serviciosRes, mobiliarioRes] = await Promise.all([
          api.get("/api/landing/servicios"),
          api.get("/api/mobiliario"),
        ]);

        const serviciosData = serviciosRes.data;
        const mobiliarioData = mobiliarioRes.data;

        const servicios = Array.isArray(serviciosData) ? serviciosData : [];
        const mobiliario = Array.isArray(mobiliarioData) ? mobiliarioData : [];

        setIncludesData(
          servicios.map((item) => ({
            id: item.id,
            title: item.title || item.titulo,
            image:
              getImageUrl(item.image_url) ||
              "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=300",
          }))
        );

        setFurnitureData(
          mobiliario.map((item) => ({
            id: item.id_mobiliario,
            name: item.nombre,
            tag: item.disponibilidad,
            description: item.descripcion,
            capacity: item.capacidad_personas,
            image: item.imagen,
          }))
        );
      } catch (error) {
        console.error("Error cargando contenido público de landing:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLandingContent();
  }, []);

  // Carrusel automático para Includes
  useEffect(() => {
    const data = loading ? INCLUDES_DATA : includesData;

    if (data.length <= 6) return;

    const interval = setInterval(() => {
      setIncludesIndex((prev) => (prev === data.length - 1 ? 0 : prev + 1));
    }, 4000);

    return () => clearInterval(interval);
  }, [includesData, loading]);

  // Funciones de navegación para Includes
  const handleIncludesPrev = () => {
    const data = loading ? INCLUDES_DATA : includesData;
    if (!data.length) return;

    setIncludesIndex((prev) => (prev === 0 ? data.length - 1 : prev - 1));
  };

  const handleIncludesNext = () => {
    const data = loading ? INCLUDES_DATA : includesData;
    if (!data.length) return;

    setIncludesIndex((prev) => (prev === data.length - 1 ? 0 : prev + 1));
  };

  const handlePrev = () => {
    const list = loading ? FURNITURE_DATA : furnitureData;
    setCurrentIndex((prev) => (prev === 0 ? list.length - 1 : prev - 1));
  };

  const handleNext = () => {
    const list = loading ? FURNITURE_DATA : furnitureData;
    setCurrentIndex((prev) => (prev === list.length - 1 ? 0 : prev + 1));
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

          <div className="includes-carousel">
            <button
              className="includes-arrow left"
              onClick={handleIncludesPrev}
              aria-label="Servicio anterior"
            >
              <ChevronLeftIcon />
            </button>

            <div className="includes-track-wrapper">
              <div className="includes-track">
                {(() => {
                  const data = loading ? INCLUDES_DATA : includesData;

                  if (!data.length) {
                    return (
                      <div className="empty-state-card">
                        No hay servicios disponibles.
                      </div>
                    );
                  }

                  const visibleItems = [];

                  for (let i = 0; i < Math.min(6, data.length); i++) {
                    const index = (includesIndex + i) % data.length;
                    visibleItems.push(data[index]);
                  }

                  return visibleItems.map((item) => (
                    <article className="include-card" key={item.id}>
                      <div className="include-image-wrapper">
                        <img
                          src={
                            item.image ||
                            "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=300"
                          }
                          alt={item.title}
                        />
                      </div>

                      <div className="include-info">
                        <h3>{item.title}</h3>
                      </div>
                    </article>
                  ));
                })()}
              </div>
            </div>

            <button
              className="includes-arrow right"
              onClick={handleIncludesNext}
              aria-label="Siguiente servicio"
            >
              <ChevronRightIcon />
            </button>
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
            <h2>Nuestro Mobiliario</h2>
            <div className="cat-divider">
              <span className="line" />
              <span className="cat-text">catálogo</span>
              <span className="line" />
            </div>
          </header>

          <div className="carousel-wrapper">
            <button
              className="nav-arrow left"
              onClick={handlePrev}
              aria-label="Anterior"
            >
              <ChevronLeftIcon />
            </button>

            <div className="carousel-cards-container">
              {(() => {
                const data = loading ? FURNITURE_DATA : furnitureData;

                if (!data.length) return null;

                const total = data.length;

                const previousIndex = (currentIndex - 1 + total) % total;
                const nextIndex = (currentIndex + 1) % total;

                const visibleItems = [
                  {
                    item: data[previousIndex],
                    index: previousIndex,
                    position: "side-card",
                  },
                  {
                    item: data[currentIndex],
                    index: currentIndex,
                    position: "active-card",
                  },
                  {
                    item: data[nextIndex],
                    index: nextIndex,
                    position: "side-card",
                  },
                ];

                return visibleItems.map(({ item, index, position }) => (
                  <article
                    key={`${item.id}-${position}`}
                    className={`furniture-card ${position}`}
                    onClick={() => setCurrentIndex(index)}
                  >
                    <div className="card-image-col">
                      <img src={item.image} alt={item.name} />
                    </div>

                    <div className="card-content-col">
                      <h3>{item.name}</h3>

                      {item.tag && (
                        <span className="availability-tag">{item.tag}</span>
                      )}

                      <p className="description">{item.description}</p>

                      {item.capacity && (
                        <div className="capacity-info">
                          <UsersIcon />
                          <span>{item.capacity}</span>
                        </div>
                      )}
                    </div>
                  </article>
                ));
              })()}
            </div>

            <button
              className="nav-arrow right"
              onClick={handleNext}
              aria-label="Siguiente"
            >
              <ChevronRightIcon />
            </button>
          </div>

          <div className="carousel-dots">
            {(loading ? FURNITURE_DATA : furnitureData).map((_, idx) => (
              <button
                key={idx}
                className={`dot ${idx === currentIndex ? "active" : ""}`}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Ir al ítem ${idx + 1}`}
              />
            ))}
          </div>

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
