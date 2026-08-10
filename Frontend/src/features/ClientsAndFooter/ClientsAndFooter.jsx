import { useState, useEffect } from "react";
import "./ClientsAndFooter.css";
import { Phone, Mail, MessageCircle, Globe } from "lucide-react";

// 1. Datos de Clientes Destacados
const CLIENTS_DATA = [
  { id: 1, name: "LAND ROVER" },
  { id: 2, name: "BMW" },
  { id: 3, name: "TOYOTA" },
  { id: 4, name: "MONT BLANC" },
  { id: 5, name: "DOLCE & GABBANA" },
];

// 2. Datos de Galería de Momentos
const GALLERY_DATA = [
  { id: 1 },
  { id: 2 },
  { id: 3 },
  { id: 4 },
  { id: 5 },
];

// SVG Icons
const CameraIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#B89357"
    strokeWidth="1.5"
  >
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg
    width="18"
    height="18"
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
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="m9 18 6-6-6-6" />
  </svg>
);

export default function ClientsAndFooter() {
  const [clientIndex, setClientIndex] = useState(0);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [clientsData, setClientsData] = useState([]);
  const [galleryData, setGalleryData] = useState([]);
  const [contactInfo, setContactInfo] = useState({});

  useEffect(() => {
    const fetchLandingData = async () => {
      try {
        const [clientesRes, momentosRes, contactoRes] = await Promise.all([
          fetch("/api/landing/clientes"),
          fetch("/api/landing/momentos"),
          fetch("/api/landing/contact"),
        ]);

        const clientesJson = await clientesRes.json();
        const momentosJson = await momentosRes.json();
        const contactoJson = await contactoRes.json();

        const clientes = Array.isArray(clientesJson) ? clientesJson : [];
        const momentos = Array.isArray(momentosJson) ? momentosJson : [];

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
        console.error("Error cargando contenido del footer:", error);
      }
    };

    fetchLandingData();
  }, []);

  // Definición unificada de fuentes de datos (fallback si no hay datos de BD)
  const displayedClients =
    clientsData.length > 0 ? clientsData : CLIENTS_DATA;
  const displayedGallery =
    galleryData.length > 0 ? galleryData : GALLERY_DATA;

  // Carrusel automático de clientes
  useEffect(() => {
    if (displayedClients.length <= 1) return;

    const interval = setInterval(() => {
      setClientIndex((prev) =>
        prev === displayedClients.length - 1 ? 0 : prev + 1
      );
    }, 3500);

    return () => clearInterval(interval);
  }, [displayedClients]);

  return (
    <div className="bottom-sections-wrapper">
      {/* SECCIÓN 1: CLIENTES DESTACADOS */}
      <section className="clients-section">
        <div className="clients-container">
          <header className="section-header">
            <h2>Clientes Destacados</h2>
            <div className="header-line" />
          </header>

          <div className="coverflow-wrapper">
            <button
              className="arrow-btn left"
              onClick={() =>
                setClientIndex((prev) =>
                  prev === 0 ? displayedClients.length - 1 : prev - 1
                )
              }
            >
              <ChevronLeftIcon />
            </button>

            <div className="coverflow-track">
              {displayedClients.map((item, idx) => {
                const isCenter = idx === clientIndex;
                return (
                  <article
                    key={item.id}
                    className={`client-card ${isCenter ? "center" : ""}`}
                  >
                    <div className="card-media">
                      <img src={item.image} alt={item.name} />
                    </div>
                    <div className="card-footer">
                      <span>{item.name}</span>
                    </div>
                  </article>
                );
              })}
            </div>

            <button
              className="arrow-btn right"
              onClick={() =>
                setClientIndex((prev) =>
                  prev === displayedClients.length - 1 ? 0 : prev + 1
                )
              }
            >
              <ChevronRightIcon />
            </button>
          </div>
        </div>
      </section>

      {/* SECCIÓN 2: GALERÍA */}
      <section className="gallery-section">
        <div className="gallery-container">
          <header className="section-header">
            <CameraIcon />
            <span className="gallery-subtitle">Galería</span>
            <h2>Momentos que hemos creado</h2>
          </header>

          <div className="coverflow-wrapper">
            <button
              className="arrow-btn left"
              onClick={() =>
                setGalleryIndex((prev) =>
                  prev === 0 ? displayedGallery.length - 1 : prev - 1
                )
              }
            >
              <ChevronLeftIcon />
            </button>

            <div className="coverflow-track">
              {displayedGallery.map((item, idx) => {
                const isCenter = idx === galleryIndex;
                return (
                  <div
                    key={item.id}
                    className={`gallery-card ${isCenter ? "center" : ""}`}
                  >
                    <img src={item.image} alt="Momento Barfest" />
                  </div>
                );
              })}
            </div>

            <button
              className="arrow-btn right"
              onClick={() =>
                setGalleryIndex((prev) =>
                  prev === displayedGallery.length - 1 ? 0 : prev + 1
                )
              }
            >
              <ChevronRightIcon />
            </button>
          </div>

          <div className="carousel-dots">
            {displayedGallery.map((_, idx) => (
              <span
                key={idx}
                className={`dot ${idx === galleryIndex ? "active" : ""}`}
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
        {/* Barra Social Superior */}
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
            <a
              href={`mailto:${contactInfo.email}`}
              aria-label="Email"
            >
              <Mail size={20} />
            </a>
          )}

          {contactInfo.instagram_url && (
            <a
              href={contactInfo.instagram_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <span>IG</span>
            </a>
          )}

          {contactInfo.tiktok_url && (
            <a
              href={contactInfo.tiktok_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
            >
              <span>TK</span>
            </a>
          )}
        </div>

        <div className="footer-content">
          {/* Marca / Branding */}
          <div className="footer-col brand-col">
            <h3 className="footer-logo">BARFEST</h3>
            <p className="footer-desc">
              Creamos experiencias premium de coctelería para bodas, eventos
              corporativos y celebraciones privadas.
            </p>
            <button className="btn-quote">COTIZA TU EVENTO</button>
          </div>

          {/* Menú de Navegación */}
          <div className="footer-col">
            <ul className="footer-links">
              <li>
                <a href="#inicio">INICIO</a>
              </li>
              <li>
                <a href="#calidades">CALIDADES</a>
              </li>
              <li>
                <a href="#modalidades">MODALIDADES</a>
              </li>
              <li>
                <a href="#cocteles">CÓCTELES</a>
              </li>
              <li>
                <a href="#mobiliario">MOBILIARIO</a>
              </li>
              <li>
                <a href="#eventos">EVENTOS</a>
              </li>
              <li>
                <a href="#contacto">CONTACTO</a>
              </li>
            </ul>
          </div>

          {/* Servicios */}
          <div className="footer-col">
            <ul className="footer-links">
              <li>
                <a href="#cocteleria">Coctelería Premium</a>
              </li>
              <li>
                <a href="#barras">Barras móviles</a>
              </li>
              <li>
                <a href="#bartenders">Bartenders</a>
              </li>
              <li>
                <a href="#signature">Cócteles Signature</a>
              </li>
              <li>
                <a href="#privados">Eventos privados</a>
              </li>
              <li>
                <a href="#corporativos">Eventos corporativos</a>
              </li>
              <li>
                <a href="#personalizacion">Personalización</a>
              </li>
            </ul>
          </div>

          {/* Contacto & Horarios */}
          <div className="footer-col contact-col">
            <ul className="social-list">
              {contactInfo.whatsapp && (
                <li>
                  <a
                    href={`https://wa.me/${contactInfo.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    WhatsApp
                  </a>
                </li>
              )}

              {contactInfo.email && (
                <li>
                  <a href={`mailto:${contactInfo.email}`}>
                    Correo electrónico
                  </a>
                </li>
              )}

              {contactInfo.instagram_url && (
                <li>
                  <a
                    href={contactInfo.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Instagram
                  </a>
                </li>
              )}

              {contactInfo.facebook_url && (
                <li>
                  <a
                    href={contactInfo.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Facebook
                  </a>
                </li>
              )}

              {contactInfo.tiktok_url && (
                <li>
                  <a
                    href={contactInfo.tiktok_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    TikTok
                  </a>
                </li>
              )}
            </ul>

            {contactInfo.schedule && (
              <p className="schedule-text">
                {contactInfo.schedule}
              </p>
            )}
          </div>
        </div>

        {/* Legal Subfooter */}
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