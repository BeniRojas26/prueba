import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./hero.css";
import { Wine, GlassWater, Beer, Sparkles } from "lucide-react";

// Mapeo dinámico de strings a componentes de iconos Lucide
const iconMap = {
  Wine: <Wine size={24} color="#222222" />,
  GlassWater: <GlassWater size={24} color="#222222" />,
  Beer: <Beer size={24} color="#222222" />,
  Sparkles: <Sparkles size={24} color="#222222" />,
};

// SVG Icons personalizados integrados
const CocktailIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M8 22h8" />
    <path d="M12 11v11" />
    <path d="m19 3-7 8-7-8Z" />
    <path d="M12 3v3" />
  </svg>
);

const LocationPinIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const ChurchIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#B89357"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 2v4M10 4h4" />
    <path d="M4 22V10l8-4 8 4v12H4z" />
    <path d="M10 22v-5a2 2 0 0 1 4 0v5" />
  </svg>
);

const MenuIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);

export default function Hero({ onNavigate, onCotizar, onCocteles, onLogin }) {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("#inicio");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [coverageCities, setCoverageCities] = useState([]);
  const [heroData, setHeroData] = useState({
    tagline: "",
    title: "",
    subtitle: "",
    button_text: "",
    button_text_2: "",
    bg_image_url: "",
    highlights: [],
    stats: [],
  });

  useEffect(() => {
  const API_URL =
    import.meta.env.VITE_API_URL ||
    "https://barfest-gcwt.vercel.app";

  fetch(`${API_URL}/api/landing/hero`)
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Error HTTP ${res.status}`);
      }
      return res.json();
    })
    .then((data) => {
      if (data) {
        setHeroData(data);
      }
    })
    .catch((error) => {
      console.log("Error cargando hero:", error);
    });
}, []);

  useEffect(() => {
  const API_URL =
    import.meta.env.VITE_API_URL ||
    "https://barfest-gcwt.vercel.app";

  fetch(`${API_URL}/api/ciudades`)
    .then((res) => {
      if (!res.ok) {
        throw new Error(
          `No se pudieron cargar las ciudades. HTTP ${res.status}`
        );
      }

      return res.json();
    })
    .then((data) => {
      setCoverageCities(
        Array.isArray(data) ? data : []
      );
    })
    .catch((error) => {
      console.log(
        "Error cargando ciudades de cobertura:",
        error
      );

      setCoverageCities([]);
    });
}, []);

  const isOtherCity = (city) =>
    city.nombre_ciudad?.trim().toLocaleLowerCase("es-MX") === "otro";

  const activeCoverageCities = coverageCities.filter(
    (city) => city.estado === "Activo" && !isOtherCity(city)
  );

  const upcomingCoverageCities = coverageCities.filter(
    (city) => city.estado === "Inactivo" && !isOtherCity(city)
  );

  const handleNav = (target, e) => {
    if (e && e.preventDefault) e.preventDefault();
    setMobileMenuOpen(false);

    if (target.startsWith("#")) {
      setActiveSection(target);
      const el = document.querySelector(target);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }

    if (target === "/cotizador" && onCotizar) return onCotizar();
    if (target === "/cocteles" && onCocteles) return onCocteles();

    if (target === "/login") {
      if (onLogin) return onLogin();
      if (onNavigate) return onNavigate("/login");
    }

    if (onNavigate) return onNavigate(target);

    navigate(target);
  };

  return (
    <div className="hero-wrapper">
      {/* NAVBAR */}
      <header className="hero-navbar glass-effect">
        <div className="navbar-logo" onClick={(e) => handleNav("#inicio", e)}>
          <div className="logo-icon">
            <CocktailIcon />
          </div>
          <div className="logo-text">
            <span className="brand-title">BARFEST</span>
            <span className="brand-subtitle">MIXOLOGY</span>
          </div>
        </div>

        <nav className={`navbar-links ${mobileMenuOpen ? "open" : ""}`}>
          {[
            { id: "#inicio", label: "INICIO" },
            { id: "#calidades", label: "CALIDADES" },
            { id: "#modalidades", label: "MODALIDADES" },
            { id: "#cocteles", label: "CÓCTELES" },
            { id: "#mobiliario", label: "MOBILIARIO" },
            { id: "#eventos", label: "EVENTOS" },
            { id: "#contacto", label: "CONTACTO" },
          ].map((link) => (
            <a
              key={link.id}
              href={link.id}
              className={activeSection === link.id ? "active" : ""}
              onClick={(e) => {
                handleNav(link.id, e);
                setMobileMenuOpen(false);
              }}
            >
              {link.label}
            </a>
          ))}

          {/* Solo móvil */}
          <button
            className="btn-link mobile-only"
            onClick={(e) => {
              handleNav("/login", e);
              setMobileMenuOpen(false);
            }}
          >
            INICIAR SESIÓN
          </button>

          <button
            className="btn-navbar-cotizar mobile-only"
            onClick={(e) => {
              handleNav("/cotizador", e);
              setMobileMenuOpen(false);
            }}
          >
            COTIZAR EVENTO <CocktailIcon />
          </button>
        </nav>

        <div className="navbar-actions">
          <button
            className="btn-link desktop-only"
            onClick={(e) => handleNav("/login", e)}
          >
            INICIAR SESIÓN
          </button>

          <button
            className="btn-navbar-cotizar desktop-only"
            onClick={(e) => handleNav("/cotizador", e)}
          >
            COTIZAR EVENTO <CocktailIcon />
          </button>

          <button
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Abrir menú"
          >
            <MenuIcon />
          </button>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="hero" id="inicio">
        <div
          className="hero-bg-image"
          style={{
            backgroundImage: `url(${heroData.bg_image_url})`,
          }}
        />
        <div className="hero-overlay" />
        <div className="hero-container">
          <div className="hero-content">
            <div className="hero-tag">
              <span className="tag-icon">
                <Wine color="#B89357" size={18} />
              </span>
              <span className="tag-text">
                {heroData.tagline || heroData.subtitle}
              </span>
            </div>

            <h1 className="hero-title">{heroData.title}</h1>

            <div className="hero-buttons">
              <button
                className="btn-primary"
                onClick={(e) => handleNav("/cotizador", e)}
              >
                {heroData.button_text} <CocktailIcon />
              </button>

              <button
                className="btn-secondary"
                onClick={(e) => handleNav("#cocteles", e)}
              >
                {heroData.button_text_2 || "VER CÓCTELES"}
              </button>
            </div>

            <div className="hero-stats">
              {heroData.stats?.map((stat, index) => (
                <React.Fragment key={stat.id || index}>
                  <div className="stat-item">
                    <h2 className="stat-number">{stat.number}</h2>
                    <span className="stat-label">{stat.label}</span>
                  </div>

                  {index !== heroData.stats.length - 1 && (
                    <div className="stat-divider" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES BAR */}
      <section className="services-icon-bar">
        <div className="services-container">
          {heroData.highlights?.map((item, index) => (
            <div className="service-card" key={item.id || index}>
              <div className="service-icon">
                {iconMap[item.icon] || <Wine size={24} color="#222222" />}
              </div>
              <div className="service-info">
                <h4>{item.title}</h4>
                <p>{item.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* COVERAGE BAR */}
      <section className="coverage-bar">
        <div className="coverage-container">
          <div className="coverage-group active-coverage">
            <div className="coverage-header">
              <LocationPinIcon />
              <span>COBERTURA</span>
            </div>
            <div className="cities-list">
              {activeCoverageCities.map((city) => (
                <div className="city-item" key={city.id_ciudad}>
                  <ChurchIcon />
                  <span>{city.nombre_ciudad}</span>
                </div>
              ))}
            </div>
          </div>

          {upcomingCoverageCities.length > 0 && (
            <>
              <div className="coverage-vertical-divider" />

              <div className="coverage-group upcoming-coverage">
                <div className="coverage-header upcoming">
                  <Sparkles size={14} />
                  <span>PRÓXIMAMENTE</span>
                </div>
                <div className="cities-list">
                  {upcomingCoverageCities.map((city) => (
                    <div className="city-item" key={city.id_ciudad}>
                      <ChurchIcon />
                      <span>{city.nombre_ciudad}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
