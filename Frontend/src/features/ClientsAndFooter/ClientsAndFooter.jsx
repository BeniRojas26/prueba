import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./ClientsAndFooter.css";
import { Phone, Mail, MessageCircle, Globe } from "lucide-react";

// Datos de prueba (fallback)
const CLIENTS_DATA = [
  { id: 1, name: "LAND ROVER" },
  { id: 2, name: "BMW" },
  { id: 3, name: "TOYOTA" },
  { id: 4, name: "MONT BLANC" },
  { id: 5, name: "DOLCE & GABBANA" },
];

const GALLERY_DATA = [
  { id: 1 },
  { id: 2 },
  { id: 3 },
  { id: 4 },
  { id: 5 },
];

const CameraIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#B89357" strokeWidth="1.5">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);

export default function ClientsAndFooter() {
  const navigate = useNavigate();
  const [clientIndex, setClientIndex] = useState(0);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [clientsData, setClientsData] = useState([]);
  const [galleryData, setGalleryData] = useState([]);
  const [contactInfo, setContactInfo] = useState({});

  useEffect(() => {
    const fetchLandingData = async () => {
      try {
        const API_URL =
          import.meta.env.VITE_API_URL ||
          "https://barfest-gcwt.vercel.app";

        const [clientesRes, momentosRes, contactoRes] =
          await Promise.all([
            fetch(`${API_URL}/api/landing/clientes`),
            fetch(`${API_URL}/api/landing/momentos`),
            fetch(`${API_URL}/api/landing/contact`),
          ]);

        const clientesJson = await clientesRes.json();
        const momentosJson = await momentosRes.json();
        const contactoJson = await contactoRes.json();

        const clientes = Array.isArray(clientesJson)
          ? clientesJson
          : [];

        const momentos = Array.isArray(momentosJson)
          ? momentosJson
          : [];

        setClientsData(
          clientes.map((item) => ({
            id: item.id,
            name: item.titulo || item.name,
            image: item.imagen || item.image,
          }))
        );

        setGalleryData(
          momentos.map((item) => ({
            id: item.id,
            image: item.imagen || item.image,
          }))
        );

        setContactInfo(contactoJson || {});
      } catch (error) {
        console.error(
          "Error cargando contenido del footer:",
          error
        );
      }
    };

    fetchLandingData();
  }, []);

  const displayedClients = clientsData.length > 0 ? clientsData : CLIENTS_DATA;
  const displayedGallery = galleryData.length > 0 ? galleryData : GALLERY_DATA;

  // Autoplay para clientes
  useEffect(() => {
    if (displayedClients.length <= 1) return;
    const interval = setInterval(() => {
      setClientIndex((prev) => (prev === displayedClients.length - 1 ? 0 : prev + 1));
    }, 3500);
    return () => clearInterval(interval);
  }, [displayedClients]);

  // Lógica de cálculo de clases 3D (igual a la de Cócteles)
  const getCardPosition = (index, currentIndex, totalItems) => {
    if (totalItems === 0) return "card hidden";

    let diff = (index - currentIndex) % totalItems;

    if (diff < -Math.floor(totalItems / 2)) {
      diff += totalItems;
    } else if (diff > Math.floor(totalItems / 2)) {
      diff -= totalItems;
    }

    if (diff === 0) return "card center";
    if (diff === -1) return "card left-1";
    if (diff === 1) return "card right-1";
    if (diff === -2) return "card left-2";
    if (diff === 2) return "card right-2";

    return "card hidden";
  };

  const prevClient = () => {
    setClientIndex((prev) => (prev === 0 ? displayedClients.length - 1 : prev - 1));
  };

  const nextClient = () => {
    setClientIndex((prev) => (prev === displayedClients.length - 1 ? 0 : prev + 1));
  };

  const prevGallery = () => {
    setGalleryIndex((prev) => (prev === 0 ? displayedGallery.length - 1 : prev - 1));
  };

  const nextGallery = () => {
    setGalleryIndex((prev) => (prev === displayedGallery.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="bottom-sections-wrapper">
      {/* SECCIÓN 1: CLIENTES DESTACADOS */}
      <section className="clients-section">
        <div className="clients-container">
          <header className="section-header">
            <h2>Clientes Destacados</h2>
            <div className="header-line" />
          </header>

          <div className="slider-container">
            <button className="arrow left" onClick={prevClient}>
              ❮
            </button>

            <div className="cards-wrapper">
              {displayedClients.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className={getCardPosition(idx, clientIndex, displayedClients.length)}
                >
                  <div className="img-container">
                    <img src={item.image || "https://placehold.co/300x400"} alt={item.name} />
                  </div>
                  <div className="card-content">
                    <h3>{item.name}</h3>
                  </div>
                </div>
              ))}
            </div>

            <button className="arrow right" onClick={nextClient}>
              ❯
            </button>
          </div>
        </div>
      </section>

      {/* SECCIÓN 2: GALERÍA DE MOMENTOS */}
      <section className="gallery-section">
        <div className="gallery-container">
          <header className="section-header">
            <CameraIcon />
            <span className="gallery-subtitle">Galería</span>
            <h2>Momentos que hemos creado</h2>
          </header>

          <div className="slider-container">
            <button className="arrow left" onClick={prevGallery}>
              ❮
            </button>

            <div className="cards-wrapper">
              {displayedGallery.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className={`gallery-coverflow-card ${getCardPosition(
                    idx,
                    galleryIndex,
                    displayedGallery.length
                  )}`}
                >
                  <img src={item.image || "https://placehold.co/300x400"} alt="Momento Barfest" />
                </div>
              ))}
            </div>

            <button className="arrow right" onClick={nextGallery}>
              ❯
            </button>
          </div>

          <div className="dots">
            {displayedGallery.map((_, idx) => (
              <span
                key={idx}
                className={`dot ${galleryIndex === idx ? "active" : ""}`}
                onClick={() => setGalleryIndex(idx)}
              />
            ))}
          </div>

          <div className="action-wrapper">
            <button className="btn-see-more">
              VER MÁS <span>→</span>
            </button>
          </div>
        </div>
      </section>

      {/* SECCIÓN 3: FOOTER */}
      <footer className="main-footer">
        <div className="footer-social-bar">
          {contactInfo.whatsapp && (
            <a
              href={`https://wa.me/${contactInfo.whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
            >
              <MessageCircle size={20} />
            </a>
          )}
          {contactInfo.email && (
            <a href={`mailto:${contactInfo.email}`} aria-label="Email">
              <Mail size={20} />
            </a>
          )}
          {contactInfo.instagram_url && (
            <a href={contactInfo.instagram_url} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <span>IG</span>
            </a>
          )}
          {contactInfo.tiktok_url && (
            <a href={contactInfo.tiktok_url} target="_blank" rel="noopener noreferrer" aria-label="TikTok">
              <span>TK</span>
            </a>
          )}
        </div>

        <div className="footer-content">
          <div className="footer-col brand-col">
            <h3 className="footer-logo">BARFEST</h3>
            <p className="footer-desc">
              Creamos experiencias premium de coctelería para bodas, eventos corporativos y celebraciones privadas.
            </p>
            <button className="btn-quote" onClick={() => navigate("/cotizador")}>
              COTIZA TU EVENTO
            </button>
          </div>

          <div className="footer-col">
            <ul className="footer-links">
              <li><a href="#inicio">INICIO</a></li>
              <li><a href="#calidades">CALIDADES</a></li>
              <li><a href="#modalidades">MODALIDADES</a></li>
              <li><a href="#cocteles">CÓCTELES</a></li>
              <li><a href="#mobiliario">MOBILIARIO</a></li>
              <li><a href="#eventos">EVENTOS</a></li>
              <li><a href="#contacto">CONTACTO</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <ul className="footer-links">
              <li><a href="#cocteleria">Coctelería Premium</a></li>
              <li><a href="#barras">Barras móviles</a></li>
              <li><a href="#bartenders">Bartenders</a></li>
              <li><a href="#signature">Cócteles Signature</a></li>
              <li><a href="#privados">Eventos privados</a></li>
              <li><a href="#corporativos">Eventos corporativos</a></li>
              <li><a href="#personalizacion">Personalización</a></li>
            </ul>
          </div>

          <div className="footer-col contact-col">
            <ul className="social-list">
              {contactInfo.whatsapp && (
                <li>
                  <a href={`https://wa.me/${contactInfo.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">
                    WhatsApp
                  </a>
                </li>
              )}
              {contactInfo.email && (
                <li><a href={`mailto:${contactInfo.email}`}>Correo electrónico</a></li>
              )}
              {contactInfo.instagram_url && (
                <li><a href={contactInfo.instagram_url} target="_blank" rel="noopener noreferrer">Instagram</a></li>
              )}
              {contactInfo.facebook_url && (
                <li><a href={contactInfo.facebook_url} target="_blank" rel="noopener noreferrer">Facebook</a></li>
              )}
              {contactInfo.tiktok_url && (
                <li><a href={contactInfo.tiktok_url} target="_blank" rel="noopener noreferrer">TikTok</a></li>
              )}
            </ul>
            {contactInfo.schedule && <p className="schedule-text">{contactInfo.schedule}</p>}
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 BARFEST MIXOLOGY.</p>
          <div className="legal-links">
            <a href="#privacidad">POLÍTICA DE PRIVACIDAD</a>
            <a href="#terminos">TÉRMINOS Y CONDICIONES</a>
            <a href="#legal">AVISO LEGAL</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
