import React, { useState } from "react";
import "./Cotizador.css";
import {
  User,
  Phone,
  Calendar,
  MapPin,
  Sparkles,
  CheckCircle,
  MessageCircle,
  FileText,
  ShieldAlert,
} from "lucide-react";

const PACKAGES_DATA = [
  {
    id: "basic",
    name: "Basic",
    price: 75,
    desc: "Básico esencial para eventos pequeños.",
  },
  {
    id: "medium",
    name: "Medium",
    price: 75,
    desc: "Ideal para eventos medianos con variedad.",
  },
  {
    id: "premium",
    name: "Premium",
    price: 111,
    popular: true,
    desc: "Experiencia completa con cocteles de autor.",
  },
  {
    id: "diamente",
    name: "Diamente",
    price: 150,
    desc: "Lujo total y barra libre ilimitada.",
  },
];

const CITIES = [
  { name: "Puebla", transportIncluded: true },
  { name: "San Andrés Cholula", transportIncluded: true },
  { name: "San Pedro Cholula", transportIncluded: true },
  { name: "Atlixco", transportIncluded: false },
  { name: "Tlaxcala", transportIncluded: false },
  { name: "Otro", transportIncluded: false },
];

export default function Cotizador() {
  // Estado del formulario
  const [nombre, setNombre] = useState("Juan Pérez");
  const [telefono, setTelefono] = useState("222 123 4567");
  const [fecha, setFecha] = useState("2025-08-15");
  const [tipoEvento, setTipoEvento] = useState("Boda");
  const [invitados, setInvitados] = useState(55);
  const [ciudad, setCiudad] = useState("Puebla");
  const [paqueteSeleccionado, setPaqueteSeleccionado] = useState(
    PACKAGES_DATA[2],
  ); // Premium
  const [modalidad, setModalidad] = useState("Coctelería 5 hrs ilimitadas");
  const [horasExtra, setHorasExtra] = useState(0);

  // Cálculos dinámicos para el resumen
  const costoBasePaquete = paqueteSeleccionado.price * invitados;
  const costoHoraExtra = horasExtra * 25 * invitados; // Ejemplo de cálculo de horas extra
  const subtotal = costoBasePaquete + costoHoraExtra;
  const iva = subtotal * 0.16;
  const total = subtotal + iva;

  const ciudadInfo = CITIES.find((c) => c.name === ciudad);

  return (
    <div className="cotizador-page">
      <header className="cotizador-main-header">
        <div className="brand-top">BARFEST MIXOLOGY</div>
        <h1>Cotiza tu evento</h1>
        <p>
          Obtén un precio estimado al instante y personaliza tu experiencia
          Barfest.
        </p>
      </header>

      <div className="cotizador-layout">
        {/* COLUMNA IZQUIERDA: FORMULARIO Y SECCIONES */}
        <div className="cotizador-form-section">
          {/* 1. Información del evento */}
          <section className="form-card">
            <h2>
              <span className="step-num">1</span> Información del evento
            </h2>
            <div className="inputs-grid">
              <div className="input-group">
                <label>NOMBRE DEL CLIENTE</label>
                <div className="input-with-icon">
                  <User size={16} />
                  <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                  />
                </div>
              </div>
              <div className="input-group">
                <label>NÚMERO TELEFÓNICO</label>
                <div className="input-with-icon">
                  <Phone size={16} />
                  <input
                    type="text"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                  />
                </div>
              </div>
              <div className="input-group">
                <label>FECHA DEL EVENTO</label>
                <div className="input-with-icon">
                  <Calendar size={16} />
                  <input
                    type="date"
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 2. Tipo de evento */}
          <section className="form-card">
            <h2>
              <span className="step-num">2</span> Tipo de evento
            </h2>
            <div className="chips-row">
              {[
                "Boda",
                "Graduación",
                "XV Años",
                "Corporativo",
                "Fiesta Privada",
                "Otro",
              ].map((tipo) => (
                <button
                  key={tipo}
                  className={`chip-btn ${tipoEvento === tipo ? "active" : ""}`}
                  onClick={() => setTipoEvento(tipo)}
                >
                  {tipo}
                </button>
              ))}
            </div>
          </section>

          {/* 3. Número de invitados */}
          <section className="form-card">
            <h2>
              <span className="step-num">3</span> Número de invitados
            </h2>
            <div className="slider-container">
              <div className="guests-indicator-bubble">
                {invitados} INVITADOS
              </div>
              <input
                type="range"
                min="20"
                max="300"
                value={invitados}
                onChange={(e) => setInvitados(Number(e.target.value))}
                className="range-slider"
              />
              <div className="slider-labels">
                <span>20</span>
                <span>100</span>
                <span>200</span>
                <span>300</span>
              </div>
            </div>
          </section>

          {/* 4. Ciudad del evento */}
          <section className="form-card">
            <h2>
              <span className="step-num">4</span> Ciudad del evento
            </h2>
            <div className="cities-grid">
              {CITIES.map((c) => (
                <button
                  key={c.name}
                  className={`city-btn ${ciudad === c.name ? "active" : ""}`}
                  onClick={() => setCiudad(c.name)}
                >
                  <MapPin size={18} />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
            {ciudadInfo?.transportIncluded && (
              <div className="transport-notice">
                🚚 <strong>Transporte incluido:</strong> Tu evento está dentro
                de nuestra zona sin costo de transporte.
              </div>
            )}
          </section>

          {/* 5. Selecciona tu paquete */}
          <section className="form-card">
            <h2>
              <span className="step-num">5</span> Selecciona tu paquete
            </h2>
            <div className="packages-grid-selector">
              {PACKAGES_DATA.map((pkg) => (
                <div
                  key={pkg.id}
                  className={`package-select-card ${paqueteSeleccionado.id === pkg.id ? "selected" : ""}`}
                  onClick={() => setPaqueteSeleccionado(pkg)}
                >
                  {pkg.popular && (
                    <span className="popular-badge-mini">MÁS POPULAR</span>
                  )}
                  <h3>{pkg.name}</h3>
                  <div className="pkg-price-tag">
                    <small>DESDE</small>
                    <strong>${pkg.price}</strong>
                    <small>/ PAX</small>
                  </div>
                  <p>{pkg.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* COLUMNA DERECHA: RESUMEN DE COTIZACIÓN FIJO */}
        <div className="cotizador-summary-section">
          <div className="summary-card-sticky">
            <h3>Resumen de tu cotización</h3>

            <div className="summary-block">
              <span className="summary-section-title">
                INFORMACIÓN DEL EVENTO
              </span>
              <p>
                <strong>Cliente:</strong> {nombre}
              </p>
              <p>
                <strong>Tel:</strong> {telefono}
              </p>
              <p>
                <strong>Fecha:</strong> {fecha}
              </p>
              <p>
                <strong>Tipo de Evento:</strong> {tipoEvento}
              </p>
            </div>

            <div className="summary-block">
              <span className="summary-section-title">CIUDAD DEL EVENTO</span>
              <p>
                {ciudad}{" "}
                {ciudadInfo?.transportIncluded ? "(Transporte Incluido)" : ""}
              </p>
            </div>

            <div className="summary-block">
              <span className="summary-section-title">EXPERIENCIA BARFEST</span>
              <p>• {invitados} invitados</p>
              <p>
                • Paquete: <strong>{paqueteSeleccionado.name}</strong>
              </p>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-line">
              <span>Barra Oasis</span>
              <span>${costoBasePaquete.toLocaleString()}</span>
            </div>

            <div className="subtotal-box">
              <span>SUBTOTAL</span>
              <span className="subtotal-amount">
                ${subtotal.toLocaleString()} MXN
              </span>
            </div>

            <div className="summary-line tax-line">
              <span>IVA (16%)</span>
              <span>
                ${iva.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
            </div>

            <div className="total-box">
              <span>TOTAL (ESTIMADO)</span>
              <span className="total-amount">
                ${total.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
            </div>
            <p className="total-disclaimer">
              *El precio final está sujeto a disponibilidad, ubicación y
              servicios adicionales cotizados al momento de la reserva final.
            </p>

            <button className="btn-continuar-reserva">CONTINUAR RESERVA</button>

            <button className="btn-whatsapp-cotizador">
              <MessageCircle size={18} /> CONTACTAR POR WHATSAPP
            </button>

            <button className="btn-pdf-cotizador">
              <FileText size={16} /> DESCARGAR PDF
            </button>

            <div className="security-notice">
              <ShieldAlert size={16} />
              <span>
                Cotización sin compromiso. Validez de 15 días sujetos a
                disponibilidad.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
