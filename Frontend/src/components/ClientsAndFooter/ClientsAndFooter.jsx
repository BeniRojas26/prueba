import React, { useState } from "react";
import "./ClientsAndFooter.css";

// 1. Datos de Clientes Destacados
const CLIENTS_DATA = [
  {
    id: 1,
    name: "LAND ROVER",
    image:
      "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 2,
    name: "BMW",
    image:
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 3,
    name: "TOYOTA",
    image:
      "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&q=80&w=600",
  },
  {
    id: 4,
    name: "MONT BLANC",
    image:
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 5,
    name: "DOLCE & GABBANA",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=400",
  },
];

// 2. Datos de Galería de Momentos
const GALLERY_DATA = [
  {
    id: 1,
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 2,
    image:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 3,
    image:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=600",
  },
  {
    id: 4,
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 5,
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400",
  },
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
  const [clientIndex, setClientIndex] = useState(2);
  const [galleryIndex, setGalleryIndex] = useState(2);

  return (
    <div className="bottom-sections-wrapper">
      {/* SECCIÓN 1: CLIENTES DESTACADOS */}
      <section className="clients-section">
        <div className="clients-container">
          <header className="section-header">
            <h2>CLIENTES DESTACADOS</h2>
            <div className="header-line" />
          </header>

          <div className="coverflow-wrapper">
            <button
              className="arrow-btn left"
              onClick={() =>
                setClientIndex((prev) =>
                  prev === 0 ? CLIENTS_DATA.length - 1 : prev - 1,
                )
              }
            >
              <ChevronLeftIcon />
            </button>

            <div className="coverflow-track">
              {CLIENTS_DATA.map((item, idx) => {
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
                  prev === CLIENTS_DATA.length - 1 ? 0 : prev + 1,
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
            <span className="gallery-subtitle">GALERÍA</span>
            <h2>Momentos que hemos creado</h2>
          </header>

          <div className="coverflow-wrapper">
            <button
              className="arrow-btn left"
              onClick={() =>
                setGalleryIndex((prev) =>
                  prev === 0 ? GALLERY_DATA.length - 1 : prev - 1,
                )
              }
            >
              <ChevronLeftIcon />
            </button>

            <div className="coverflow-track">
              {GALLERY_DATA.map((item, idx) => {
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
                  prev === GALLERY_DATA.length - 1 ? 0 : prev + 1,
                )
              }
            >
              <ChevronRightIcon />
            </button>
          </div>

          <div className="carousel-dots">
            {GALLERY_DATA.map((_, idx) => (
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
          <a href="#phone" aria-label="Teléfono">
            📞
          </a>
          <a href="#email" aria-label="Email">
            ✉️
          </a>
          <a href="#instagram" aria-label="Instagram">
            📷
          </a>
          <a href="#tiktok" aria-label="TikTok">
            🎵
          </a>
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
              <li>
                <a href="#wa">WhatsApp</a>
              </li>
              <li>
                <a href="#mail">Correo electrónico</a>
              </li>
              <li>
                <a href="#ig">Instagram</a>
              </li>
              <li>
                <a href="#fb">Facebook</a>
              </li>
              <li>
                <a href="#tk">TikTok</a>
              </li>
            </ul>
            <p className="schedule-text">
              Lunes a Domingo:
              <br />
              10:00 AM - 10:00 PM
            </p>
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
