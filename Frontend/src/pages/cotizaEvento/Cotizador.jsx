import { useState, useEffect } from "react";
import "./Cotizador.css";
import PresupuestoPDF from "./PresupuestoPDF"; 

import {
  User,
  Phone,
  Calendar,
  Mail,
  ArrowLeft,
  MessageCircle,
  Download,
  ShieldCheck,
} from "lucide-react";
import PresupuestoPDF from "./PresupuestoPDF";

// Tarifas de transporte por ciudad (Local)
const TARIFAS_TRANSPORTE = {
  Puebla: 0,
  "San Andrés Cholula": 0,
  "San Pedro Cholula": 0,
  Atlixco: 2500,
  CDMX: 6000,
  Zacatelco: 2000,
  Apizaco: 3500,
  Tlaxcala: 5000,
  Morelos: 7000,
  Otro: null,
};

// LISTA BASE DE CÓCTELES
const COCTELES_BASE = {
  MEXICAN_MANDRAS: {
    id: 101,
    nombre: "MEXICAN MANDRAS",
    imagen:
      "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=200&q=80",
  },
  PINEAPPLE_SOUR: {
    id: 102,
    nombre: "PINEAPPLE SOUR",
    imagen:
      "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=200&q=80",
  },
  BERRY_FUSION: {
    id: 103,
    nombre: "BERRY FUSION",
    imagen:
      "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?auto=format&fit=crop&w=200&q=80",
  },
  MARACUZCAL: {
    id: 104,
    nombre: "MARACUZCAL",
    imagen:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=200&q=80",
  },
  WHITE_CHERRY: {
    id: 105,
    nombre: "WHITE CHERRY",
    imagen:
      "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=200&q=80",
  },
  MARGARITA: {
    id: 201,
    nombre: "MARGARITA",
    imagen:
      "https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=200&q=80",
  },
  TEQUILA_SUNRISE: {
    id: 202,
    nombre: "TEQUILA SUNRISE",
    imagen:
      "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=200&q=80",
  },
  DAIQUIRI: {
    id: 203,
    nombre: "DAIQUIRI",
    imagen:
      "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=200&q=80",
  },
  PINA_COLADA: {
    id: 204,
    nombre: "PIÑA COLADA",
    imagen:
      "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=200&q=80",
  },
  MEDIAS_DE_SEDA: {
    id: 205,
    nombre: "MEDIAS DE SEDA",
    imagen:
      "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?auto=format&fit=crop&w=200&q=80",
  },
  WHISKY_LEMONADE: {
    id: 206,
    nombre: "WHISKY LEMONADE",
    imagen:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=200&q=80",
  },
  ELECTRIC_LEMONADE: {
    id: 207,
    nombre: "ELECTRIC LEMONADE",
    imagen:
      "https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=200&q=80",
  },
  LONG_ISLAND: {
    id: 208,
    nombre: "LONG ISLAND ICE TEA",
    imagen:
      "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=200&q=80",
  },
};

const COCTELES_BASIC = [
  COCTELES_BASE.MARGARITA,
  COCTELES_BASE.TEQUILA_SUNRISE,
  COCTELES_BASE.DAIQUIRI,
  COCTELES_BASE.PINA_COLADA,
  COCTELES_BASE.WHISKY_LEMONADE,
  COCTELES_BASE.ELECTRIC_LEMONADE,
  COCTELES_BASE.LONG_ISLAND,
  COCTELES_BASE.MEDIAS_DE_SEDA,
];

const COCTELES_MEDIUM = [
  ...COCTELES_BASIC,
  COCTELES_BASE.MEXICAN_MANDRAS,
  COCTELES_BASE.PINEAPPLE_SOUR,
];

const COCTELES_PREMIUM = [
  ...COCTELES_MEDIUM,
  COCTELES_BASE.BERRY_FUSION,
  COCTELES_BASE.MARACUZCAL,
  COCTELES_BASE.WHITE_CHERRY,
];

const PAQUETES = [
  {
    id: "basic",
    nombre: "Basic",
    popular: false,
    imagen:
      "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=400&q=80",
    cocteles: COCTELES_BASIC,
  },
  {
    id: "medium",
    nombre: "Medium",
    popular: false,
    imagen:
      "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=400&q=80",
    cocteles: COCTELES_MEDIUM,
  },
  {
    id: "premium",
    nombre: "Premium",
    popular: true,
    imagen:
      "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?auto=format&fit=crop&w=400&q=80",
    cocteles: COCTELES_PREMIUM,
  },
  {
    id: "diamante",
    nombre: "Diamante",
    popular: false,
    imagen:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=400&q=80",
    cocteles: COCTELES_PREMIUM,
  },
];

const TABLA_PRECIOS = {
  basic: {
    bienvenida: 54,
    horas: {
      1: 82,
      2: 128,
      3: 131,
      4: 135,
      5: 155,
      6: 171,
      7: 202,
      8: 228,
      9: 259,
      10: 290,
    },
  },
  medium: {
    bienvenida: 75,
    horas: {
      1: 98,
      2: 176,
      3: 186,
      4: 197,
      5: 223,
      6: 248,
      7: 290,
      8: 331,
      9: 373,
      10: 414,
    },
  },
  premium: {
    bienvenida: 111,
    horas: {
      1: 139,
      2: 259,
      3: 279,
      4: 300,
      5: 342,
      6: 383,
      7: 445,
      8: 507,
      9: 569,
      10: 631,
    },
  },
  diamante: {
    bienvenida: 160,
    horas: {
      1: 210,
      2: 350,
      3: 410,
      4: 480,
      5: 580,
      6: 660,
      7: 700,
      8: 750,
      9: 800,
      10: 850,
    },
  },
};

const MOBILIARIO_OPCIONES = [
  {
    id: "black_onyx_compacta",
    nombre: 'Barra "Black Onyx" (versión compacta)',
    capacidad: "Configuración ideal para 20 a 70 personas",
    disponibilidad: "Siempre disponible",
    precioExtra: 0,
    imagen:
      "https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "black_onyx_grande",
    nombre: 'Barra "Black Onyx" (versión grande)',
    capacidad: "Ideal para +100 personas",
    disponibilidad: "Siempre disponible",
    precioExtra: 0,
    imagen:
      "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "carrito_nomad",
    nombre: 'Carrito "Nomad"',
    capacidad: "Ideal para eventos de 20 a 70 personas",
    disponibilidad: "Siempre disponible",
    precioExtra: 600,
    imagen:
      "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "shadow_wood",
    nombre: 'Barra "Shadow Wood"',
    capacidad: "Ideal para 20 a 80 personas",
    disponibilidad: "Sujeto a disponibilidad",
    precioExtra: 600,
    imagen:
      "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "oasis_pequena",
    nombre: 'Barra "Oasis" (versión pequeña)',
    capacidad: "Ideal para 20 a 70 personas",
    disponibilidad: "Sujeto a disponibilidad",
    precioExtra: 1500,
    imagen:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "oasis_grande",
    nombre: 'Barra "Oasis" (versión grande)',
    capacidad: "Ideal para +100 personas",
    disponibilidad: "Sujeto a disponibilidad",
    precioExtra: 1500,
    imagen:
      "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "white_moment",
    nombre: 'Barra "White Moment"',
    capacidad: "Configuración ideal para +100 personas",
    disponibilidad: "Sujeto a disponibilidad",
    precioExtra: 2500,
    imagen:
      "https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=400&q=80",
  },
];

export default function Cotizador() {
  const [loading, setLoading] = useState(false);
  const [paquetes, setPaquetes] = useState([]);

  // Estados de Configuración de Servicio
  const [modalidadTipo, setModalidadTipo] = useState("4_hrs"); // 'bienvenida' | 'horas'
  const [horasSeleccionadas, setHorasSeleccionadas] = useState(4);

  // Datos del Cliente y Evento
  const [nombre, setNombre] = useState("Juan Pérez");
  const [telefono, setTelefono] = useState("222 123 4567");
  const [email, setEmail] = useState("juan@perez.com");
  const [fecha, setFecha] = useState("2026-08-18");
  const [tipoEvento, setTipoEvento] = useState("Boda");
  const [invitados, setInvitados] = useState(55);
  const [ciudadSeleccionada, setCiudadSeleccionada] = useState("Puebla");
  const [paqueteSeleccionado, setPaqueteSeleccionado] = useState(null);
  const [mobiliarioSeleccionado, setMobiliarioSeleccionado] = useState(
    MOBILIARIO_OPCIONES[0],
  );

  useEffect(() => {
    obtenerPaquetes();
  }, []);

  const obtenerPaquetes = async () => {
    try {
      const respuesta = await fetch("http://localhost:4000/paquetes");

      const datos = await respuesta.json();

      setPaquetes(datos);
    } catch (error) {
      console.error("Error cargando paquetes:", error);
    }
  };

  // Selección de Modalidad Simplificada
  const seleccionarModalidad = (tipo, horas = 4) => {
    if (tipo === "bienvenida") {
      setModalidadTipo("bienvenida");
    } else {
      setModalidadTipo("horas");
      setHorasSeleccionadas(horas);
    }
  };

  // Cálculo del subtotal base según paquete y modalidad
  const calcularSubtotal = () => {
    const pkgKey = paqueteSeleccionado
      ? paqueteSeleccionado.toLowerCase()
      : "basic";
    const tarifas = TABLA_PRECIOS[pkgKey] || TABLA_PRECIOS.basic;
    if (modalidadTipo === "bienvenida") {
      const piezas = invitados < 50 ? 50 : invitados;
      return piezas * tarifas.bienvenida;
    } else {
      const precioPersona =
        tarifas.horas[horasSeleccionadas] || tarifas.horas[4];
      return invitados * precioPersona;
    }
  };

  if (loading) {
    return <div className="cotizador-loading">Cargando cotizador...</div>;
  }

  // Cálculos dinámicos
  const subtotalBase = calcularSubtotal();
  const costoMobiliarioExtra = mobiliarioSeleccionado?.precioExtra || 0;

  const subtotal = subtotalBase + costoMobiliarioExtra;
  const iva = subtotal * 0.16;
  const transporteCosto = TARIFAS_TRANSPORTE[ciudadSeleccionada] || 0;
  const totalConTransporte = subtotal + iva + transporteCosto;

  const handleContinuarReserva = async () => {
    try {
      const partesNombre = nombre.trim().split(" ");
      const primerNombre = partesNombre[0] || "Cliente";
      const apellidoPaterno = partesNombre.slice(1).join(" ") || "Por definir";

      const MAPA_PAQUETES_ID = {
        Basic: 10,
        Medium: 11,
        Premium: 12,
        Diamante: 9,
      };

      const datosCotizador = {
        id_cliente: null,
        nombre: primerNombre,
        apellidos: apellidoPaterno,
        correo: email || "cliente@barfest.com",
        telefono: telefono,
        id_paquete: MAPA_PAQUETES_ID[paqueteSeleccionado] || 12,
        cantidad_personas: invitados,
        fecha_evento: fecha,
        horas_extra: horasSeleccionadas > 4 ? horasSeleccionadas - 4 : 0,
        total_estimado: totalConTransporte,
      };

      const res = await fetch("http://localhost:4000/solicitudes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datosCotizador),
      });

      const data = await res.json();

      if (res.ok || data?.id_solicitud) {
        const idSol = data?.id_solicitud || "generado";
        alert(
          `¡Cotización enviada con éxito! Folio #${idSol}. Nos pondremos en contacto contigo pronto.`,
        );
      } else {
        alert(
          "Error al enviar la solicitud: " +
            (data?.mensaje || "Error inesperado"),
        );
      }
    } catch (error) {
      console.error(error);
      alert(
        "No se pudo conectar con el servidor. Verifica que el Backend esté corriendo en el puerto 4000.",
      );
    }
  };

  return (
    <div className="cotizador-page">
      {/* HEADER SUPERIOR */}
      <header className="cotizador-main-header">
        <div className="header-top-bar">
          <div className="brand-logo">
            BARFEST <span>MIXOLOGY</span>
          </div>
          <a href="/" className="btn-back">
            <ArrowLeft size={14} /> Volver al inicio
          </a>
        </div>
        <h1>Cotiza tu evento</h1>
        <p className="subtitle">
          Obtén un precio estimado al instante y personaliza tu experiencia
          Barfest.
        </p>
      </header>

      <div className="cotizador-layout">
        {/* COLUMNA IZQUIERDA: PASOS */}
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
                <label>CORREO ELECTRÓNICO</label>
                <div className="input-with-icon">
                  <Mail size={16} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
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
                  type="button"
                  className={`chip-btn ${tipoEvento === tipo ? "active" : ""}`}
                  onClick={() => setTipoEvento(tipo)}
                >
                  {tipo.toUpperCase()}
                </button>
              ))}
            </div>
          </section>

          {/* 3. Número de invitados */}
          <section
            className="form-card"
            style={{ padding: "16px 20px", minHeight: "auto" }}
          >
            <h2>
              <span className="step-num">3</span> Número de invitados
            </h2>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: "100%",
                marginTop: "4px",
              }}
            >
              <div
                style={{
                  textAlign: "center",
                  marginBottom: "4px",
                  lineHeight: "1",
                }}
              >
                <span
                  style={{
                    fontSize: "24px",
                    fontWeight: "700",
                    color: "#2b2b2b",
                    display: "block",
                    lineHeight: "1",
                  }}
                >
                  {invitados}
                </span>
                <span
                  style={{
                    fontSize: "10px",
                    fontWeight: "600",
                    letterSpacing: "1.5px",
                    color: "#777",
                    display: "block",
                    marginTop: "2px",
                  }}
                >
                  INVITADOS
                </span>
              </div>
              <input
                type="range"
                min="20"
                max="500"
                value={invitados}
                onChange={(e) => setInvitados(Number(e.target.value))}
                className="range-slider"
                style={{
                  width: "100%",
                  margin: "4px 0",
                  accentColor: "#4a4a4a",
                  cursor: "pointer",
                }}
              />
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "11px",
                  color: "#888",
                }}
              >
                <span>20</span>
                <span>125</span>
                <span>250</span>
                <span>375</span>
                <span>500</span>
              </div>
              <p
                style={{
                  fontSize: "11px",
                  color: "#888",
                  fontStyle: "italic",
                  marginTop: "6px",
                  marginBottom: "0",
                  textAlign: "center",
                }}
              >
                ¿Tu evento es para menos de 20 personas? Contáctanos para una
                cotización personalizada.
              </p>
            </div>
          </section>

          {/* 4. CIUDAD DEL EVENTO */}
          <div className="form-card">
            <h2>
              <span className="step-num">4</span> Ciudad del evento
            </h2>
            <div className="cities-grid">
              {Object.keys(TARIFAS_TRANSPORTE).map((ciudad) => (
                <button
                  key={ciudad}
                  type="button"
                  className={`city-btn ${ciudadSeleccionada === ciudad ? "active" : ""}`}
                  onClick={() => setCiudadSeleccionada(ciudad)}
                >
                  <svg
                    className="city-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-10a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>{ciudad}</span>
                </button>
              ))}
            </div>
            {ciudadSeleccionada && (
              <div
                className={`transport-notice ${ciudadSeleccionada === "Otro" ? "notice-warning" : ""}`}
              >
                <svg
                  className="notice-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="16" height="13" x="1" y="6" rx="2" />
                  <path d="M17 9h4l3 4v6h-2" />
                  <circle cx="7" cy="19" r="2" />
                  <circle cx="17" cy="19" r="2" />
                </svg>
                <div>
                  {ciudadSeleccionada === "Otro" ? (
                    <p>
                      <strong>Costo de transporte pendiente:</strong> Ponte en
                      contacto con nosotros para cotizar la logística a tu
                      ubicación.
                    </p>
                  ) : TARIFAS_TRANSPORTE[ciudadSeleccionada] === 0 ? (
                    <p>
                      <strong>Transporte incluido:</strong> Tu evento está
                      dentro de nuestra zona de cobertura sin costo adicional.
                    </p>
                  ) : (
                    <p>
                      <strong>Transporte considerado:</strong> Se aplica cargo
                      por viáticos de traslado a {ciudadSeleccionada}.{" "}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 5. SELECCIONA TU PAQUETE */}
          <div className="form-card">
            <h2>
              <span className="step-num">5</span> Selecciona tu paquete
            </h2>
            <div className="packages-grid-selector">
              {PAQUETES.map((pkg) => (
                <div
                  key={pkg.id}
                  className={`package-select-card ${paqueteSeleccionado === pkg.nombre ? "selected" : ""}`}
                  onClick={() => setPaqueteSeleccionado(pkg.nombre)}
                >
                  {pkg.popular && (
                    <span className="popular-badge-mini">MÁS POPULAR</span>
                  )}

                  <div className="pkg-img-wrapper">
                    <img
                      src={pkg.imagen}
                      alt={pkg.nombre}
                      className="pkg-thumb"
                    />
                  </div>
                  <div className="pkg-info">
                    <h3>{pkg.nombre}</h3>
                  </div>
                </div>
              ))}
            </div>
            {(() => {
              const pkgActual =
                PAQUETES.find((p) => p.nombre === paqueteSeleccionado) ||
                PAQUETES[0];
              return (
                <div className="cocteles-preview-section">
                  <h4>
                    CÓCTELES INCLUIDOS EN {pkgActual.nombre.toUpperCase()}{" "}
                    (EJEMPLOS)
                  </h4>

                  <div className="cocteles-grid">
                    {pkgActual.cocteles.slice(0, 10).map((coctel, index) => (
                      <div
                        key={coctel.id || index}
                        className="coctel-card-item"
                        title={coctel.nombre}
                      >
                        <img src={coctel.imagen} alt={coctel.nombre} />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* 6. MODALIDAD */}
          <section className="form-card">
            <h2>
              <span className="step-num">6</span> Modalidad
            </h2>

            <div className="modalidad-grid">
              {/* CÓCTEL DE BIENVENIDA */}
              <div
                className={`modalidad-card ${modalidadTipo === "bienvenida" ? "selected" : ""}`}
                onClick={() => seleccionarModalidad("bienvenida")}
              >
                <input
                  type="radio"
                  name="modalidad"
                  checked={modalidadTipo === "bienvenida"}
                  onChange={() => seleccionarModalidad("bienvenida")}
                />
                <div className="modalidad-info">
                  <span className="modalidad-title">Cóctel de bienvenida</span>
                  <span className="modalidad-subtitle">Mínimo 50 piezas</span>
                </div>
              </div>
              {/* COCTELERÍA 4 HRS */}
              <div
                className={`modalidad-card ${modalidadTipo === "horas" && horasSeleccionadas === 4 ? "selected" : ""}`}
                onClick={() => seleccionarModalidad("horas", 4)}
              >
                <input
                  type="radio"
                  name="modalidad"
                  checked={
                    modalidadTipo === "horas" && horasSeleccionadas === 4
                  }
                  onChange={() => seleccionarModalidad("horas", 4)}
                />
                <div className="modalidad-info">
                  <span className="modalidad-title">
                    Coctelería 4 hrs ilimitadas
                  </span>
                </div>
              </div>
              {/* COCTELERÍA 6 HRS */}
              <div
                className={`modalidad-card ${modalidadTipo === "horas" && horasSeleccionadas === 6 ? "selected" : ""}`}
                onClick={() => seleccionarModalidad("horas", 6)}
              >
                <input
                  type="radio"
                  name="modalidad"
                  checked={
                    modalidadTipo === "horas" && horasSeleccionadas === 6
                  }
                  onChange={() => seleccionarModalidad("horas", 6)}
                />
                <div className="modalidad-info">
                  <span className="modalidad-title">
                    Coctelería 6 hrs ilimitadas
                  </span>
                </div>
              </div>
            </div>

            {/* SECCIÓN MÁS HORAS */}
            {modalidadTipo !== "bienvenida" && (
              <div className="mas-horas-container">
                <h3>
                  <span>+</span> Más Horas
                </h3>
                <div className="horas-pills">
                  {[3, 5, 7, 8, 9, 10].map((h) => (
                    <button
                      key={h}
                      type="button"
                      className={`pill-btn ${horasSeleccionadas === h ? "active" : ""}`}
                      onClick={() => seleccionarModalidad("horas", h)}
                    >
                      {h}h
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* 7. MOBILIARIO */}
          <section className="form-card">
            <h2>
              <span className="step-num">7</span> Mobiliario para tu evento
            </h2>
            <div className="mobiliario-grid">
              {MOBILIARIO_OPCIONES.map((mob) => {
                const isSelected = mobiliarioSeleccionado?.id === mob.id;
                return (
                  <div
                    key={mob.id}
                    className={`mobiliario-card ${isSelected ? "selected" : ""}`}
                    onClick={() => setMobiliarioSeleccionado(mob)}
                  >
                    <div className="mob-img-wrapper">
                      <img src={mob.imagen} alt={mob.nombre} />
                      {mob.precioExtra > 0 ? (
                        <span className="badge-precio-extra">
                          +${mob.precioExtra.toLocaleString("es-MX")} MXN
                        </span>
                      ) : (
                        <span className="badge-incluido">Incluido</span>
                      )}
                    </div>
                    <div className="mob-info">
                      <h4>{mob.nombre}</h4>
                      <p className="mob-capacidad">🍸 {mob.capacidad}</p>

                      <span
                        className={`mob-disponibilidad ${mob.disponibilidad === "Siempre disponible" ? "disponible" : "sujeto"}`}
                      >
                        {mob.disponibilidad === "Siempre disponible"
                          ? "✓ Siempre disponible"
                          : "⏳ Sujeto a disponibilidad"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <button
            type="button"
            className="btn-cotizar-main"
            onClick={handleContinuarReserva}
          >
            COTIZAR
          </button>
        </div>

        {/* COLUMNA DERECHA: RESUMEN FIJO */}
        <div className="cotizador-summary-section">
          <div className="summary-card-sticky">
            <h3>Resumen de tu cotización</h3>

            {/* INFORMACIÓN DEL EVENTO */}
            <div className="summary-block">
              <span className="summary-section-title">
                INFORMACIÓN DEL EVENTO
              </span>
              <p>
                <strong>Cliente:</strong> {nombre || "Por definir"}
              </p>
              <p>
                <strong>Tel:</strong> {telefono || "Por definir"}
              </p>
              <p>
                <strong>Correo:</strong> {email || "Por definir"}
              </p>
              <p>
                <strong>Fecha:</strong> {fecha || "Por definir"}
              </p>
              <p>
                <strong>Tipo de Evento:</strong> {tipoEvento || "Por definir"}
              </p>
            </div>

            {/* CIUDAD DEL EVENTO */}
            <div className="summary-block">
              <span className="summary-section-title">CIUDAD DEL EVENTO</span>
              <p className="summary-highlight">
                {ciudadSeleccionada
                  ? `${ciudadSeleccionada} ${transporteCosto === 0 ? "(Transporte incluido)" : `(+$${transporteCosto.toLocaleString()} MXN)`}`
                  : "No seleccionada"}
              </p>
            </div>

            {/* EXPERIENCIA BARFEST */}
            <div className="summary-block">
              <span className="summary-section-title">EXPERIENCIA BARFEST</span>
              <p>• {invitados || 0} invitados</p>

              {/* Selector de Calidad (Paquete) */}
              <div className="summary-selector-group">
                <span className="summary-sublabel">
                  Selecciona la calidad de tu experiencia
                </span>
                <div className="summary-toggle-buttons">
                  {["Premium", "Medium", "Basic", "Diamante"].map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={
                        paqueteSeleccionado === c
                          ? "summary-btn active"
                          : "summary-btn"
                      }
                      onClick={() => setPaqueteSeleccionado(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selector de Modalidad */}
              <div className="summary-selector-group">
                <span className="summary-price">
                  ${subtotalBase.toLocaleString("es-MX")} MXN
                </span>
                <div className="summary-toggle-buttons vertical">
                  <button
                    type="button"
                    className={`summary-btn ${modalidadTipo === "bienvenida" ? "active" : ""}`}
                    onClick={() => seleccionarModalidad("bienvenida")}
                  >
                    COCTEL DE BIENVENIDA
                  </button>
                  <button
                    type="button"
                    className={`summary-btn ${modalidadTipo === "horas" && horasSeleccionadas === 4 ? "active" : ""}`}
                    onClick={() => seleccionarModalidad("horas", 4)}
                  >
                    COCTELERIA 4 HRS ILIMITADAS
                  </button>
                  <button
                    type="button"
                    className={`summary-btn ${modalidadTipo === "horas" && horasSeleccionadas === 6 ? "active" : ""}`}
                    onClick={() => seleccionarModalidad("horas", 6)}
                  >
                    COCTELERIA 6 HRS ILIMITADAS
                  </button>
                </div>
              </div>
            </div>

            {/* MOBILIARIO */}
            <div className="summary-block">
              <span className="summary-section-title">MOBILIARIO</span>
              <div className="summary-flex-row">
                <span>{mobiliarioSeleccionado?.nombre || "Ninguno"}</span>
                <strong>${costoMobiliarioExtra.toLocaleString("es-MX")}</strong>
              </div>
            </div>

            {/* SUBTOTAL */}
            <div className="summary-subtotal-box">
              <span>SUBTOTAL</span>
              <span className="subtotal-amount">
                $
                {subtotal.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
              </span>
            </div>

            {/* TOTAL ESTIMADO Y BOTONES */}
            <div className="summary-totals-block">
              <div className="summary-flex-row">
                <span>IVA (16%)</span>
                <span>
                  ${iva.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="summary-total-final">
                <span className="summary-sublabel-bold">TOTAL ESTIMADO</span>
                <h2 className="total-amount-left">
                  $
                  {totalConTransporte.toLocaleString("es-MX", {
                    minimumFractionDigits: 2,
                  })}
                </h2>
              </div>

              <p className="summary-disclaimer">
                * El precio puede variar según disponibilidad, ubicación y
                servicios adicionales solicitados al momento de la reserva
                formal.
              </p>

              {/* BOTONES DE ACCIÓN */}
              <div className="summary-actions-stack">
                <button
                  type="button"
                  className="btn-continuar-reserva"
                  onClick={handleContinuarReserva}
                >
                  CONTINUAR RESERVA
                </button>

                <a
                  href={`https://wa.me/522221234567?text=Hola,%20me%20interesa%20una%20cotización%20para%20un%20evento%20de%20${invitados}%20personas.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp"
                >
                  <MessageCircle size={18} /> CONTACTAR POR WHATSAPP
                </a>

                <button
                  type="button"
                  className="btn-download-pdf"
                  onClick={() => alert("Generando PDF...")}
                >
                  <Download size={18} /> DESCARGAR PDF
                </button>
              </div>

              {/* NOTA COTIZACIÓN SIN COMPROMISO */}
              <div className="cotizacion-info-card">
                <ShieldCheck size={20} className="info-icon" />
                <div>
                  <h4>Cotización sin compromiso</h4>
                  <p>
                    Este documento es informativo. No representa un cargo
                    inmediato y tiene una validez de 15 días naturales.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PLANTILLA PDF OCULTA */}
      <div style={{ position: "absolute", left: "-9999px", top: "-9999px" }}>
        <PresupuestoPDF
          datosCotizacion={{
            cliente: nombre,
            telefono: telefono,
            fechaEvento: fecha,
            ciudad: ciudadSeleccionada,
            invitados: invitados,
            tipoEvento: tipoEvento,
            mobiliarioSeleccionado: mobiliarioSeleccionado?.nombre || "",
paqueteSeleccionado: paqueteSeleccionado || "Sin paquete",              horasElegidas: horasSeleccionadas,
            esBienvenida: modalidadTipo === "bienvenida",
          }}
        />
      </div>
    </div>
  );
}
