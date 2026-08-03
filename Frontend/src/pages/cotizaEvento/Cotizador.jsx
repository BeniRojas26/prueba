import { useState, useEffect } from "react";
import "./Cotizador.css";
import {
  User,
  Mail,
  Calendar,
  MapPin,
  MessageCircle,
  FileText,
  ShieldAlert,
  ArrowLeft,
} from "lucide-react";

export default function Cotizador({ onBack = () => window.history.back() }) {
  // Estados para almacenar datos del backend
  const [packagesData, setPackagesData] = useState([]);
  const [citiesData, setCitiesData] = useState([]);
  const [modalidadesData, setModalidadesData] = useState([]);
  const [mobiliarioData, setMobiliarioData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Estado del formulario
  const [nombre, setNombre] = useState("Juan Pérez");
  const [correo, setCorreo] = useState("");
  const [telefono, setTelefono] = useState("222 123 4567");
  const [fecha, setFecha] = useState("2025-08-15");
  const [tipoEvento, setTipoEvento] = useState("Boda");
  const [invitados, setInvitados] = useState(55);
  const [ciudad, setCiudad] = useState("");
  const [paqueteSeleccionado, setPaqueteSeleccionado] = useState(null);
  const [modalidad, setModalidad] = useState("");
  const [horasExtra, setHorasExtra] = useState(0);
  const [mobiliarioSeleccionado, setMobiliarioSeleccionado] = useState(null);

  // Cargar datos del backend al montar el componente
  useEffect(() => {
    const cargarDatosAPI = async () => {
      try {
        const resPaquetes = await fetch(
          "/cotizador/paquetes",
        );

        const paquetes = await resPaquetes.json();
        setPackagesData(paquetes);

        if (paquetes.length > 0) {
          setPaqueteSeleccionado(paquetes[0]);
        }

        setLoading(false);
      } catch (error) {
        console.error("Error al cargar paquetes:", error);
        setLoading(false);
      }
    };

    cargarDatosAPI();
  }, []);

  // Cálculos dinámicos
  const precioBasePaquete = paqueteSeleccionado
    ? Number(paqueteSeleccionado.precio_base)
    : 0;
  const precioHoraExtraUnitario = paqueteSeleccionado
    ? Number(paqueteSeleccionado.precio_hora_extra || 0)
    : 0;

  const costoBasePaquete = precioBasePaquete * invitados;
  const costoHoraExtra = horasExtra * precioHoraExtraUnitario * invitados;

  const modalidadObj = modalidadesData.find((m) => m.nombre === modalidad);
  const costoModalidad = modalidadObj
    ? Number(modalidadObj.precio_extra || 0)
    : 0;

  const subtotal = costoBasePaquete + costoHoraExtra + costoModalidad;
  const iva = subtotal * 0.16;
  const total = subtotal + iva;

  const ciudadInfo = citiesData.find((c) => c.nombre === ciudad);
  const transporteCosto = ciudadInfo ? Number(ciudadInfo.costo_transporte) : 0;
  const totalConTransporte = total + transporteCosto;

  // Manejador para enviar la solicitud al backend
  const handleContinuarReserva = async () => {
    try {
      const partesNombre = nombre.trim().split(" ");
      const primerNombre = partesNombre[0] || "Cliente";
      const apellidoPaterno = partesNombre.slice(1).join(" ") || "Por definir";

      const datosCotizador = {
        id_cliente: null,
        nombre: primerNombre,
        apellidos: apellidoPaterno,
        correo: correo || "",
        telefono: telefono || "",
        id_paquete: paqueteSeleccionado ? paqueteSeleccionado.id_paquete ?? paqueteSeleccionado.id : null,
        cantidad_personas: Number(invitados) || 0,
        fecha_evento: fecha || null,
      };

      const respuesta = await fetch("/solicitudes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datosCotizador),
      });

      const resultado = await respuesta.json().catch(() => ({}));

      if (respuesta.ok) {
        alert(
          `¡Cotización enviada con éxito! Tu folio de solicitud es el #${resultado.id_solicitud ?? "n/a"}. Nos pondremos en contacto contigo.`,
        );
      } else {
        alert("Error al enviar la solicitud: " + (resultado.mensaje || "Respuesta inesperada del servidor"));
      }
    } catch (error) {
      console.error("Error de red:", error);
      alert("No se pudo conectar con el servidor.");
    }
  };

  return (
    <div className="cotizador-page">
      <header className="cotizador-main-header">
        <button
          className="btn-regresar"
          onClick={onBack}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "15px",
            background: "transparent",
            border: "none",
            color: "inherit",
            cursor: "pointer",
            fontSize: "1rem",
          }}
        >
          <ArrowLeft size={20} /> Regresar
        </button>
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
                <label>Correo electronico</label>
                <div className="input-with-icon">
                  <Mail />
                  <input
                    type="email"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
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
              {citiesData.map((c) => (
                <button
                  key={c.id_ciudad}
                  className={`city-btn ${ciudad === c.nombre ? "active" : ""}`}
                  onClick={() => setCiudad(c.nombre)}
                >
                  <MapPin size={18} />
                  <span>{c.nombre}</span>
                </button>
              ))}
            </div>
            {transporteCosto === 0 && (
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
              {packagesData.map((pkg, index) => (
                <div
                  key={pkg.id_paquete}
                  className={`package-select-card ${paqueteSeleccionado?.id_paquete === pkg.id_paquete ? "selected" : ""}`}
                  onClick={() => setPaqueteSeleccionado(pkg)}
                >
                  {index === 3 && (
                    <span className="popular-badge-mini">MÁS POPULAR</span>
                  )}
                  <img
                    src="https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=400&q=80"
                    alt={pkg.nombre_paquete}
                    className="pkg-thumb"
                  />
                  <h3>{pkg.nombre_paquete}</h3>
                  <div className="pkg-price-tag">
                    <small>DESDE</small>
                    <strong>${pkg.precio_base}</strong>
                    <small>/ PAX</small>
                  </div>
                  <p>{pkg.descripcion}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 6. Modalidad */}
          <section className="form-card">
            <h2>
              <span className="step-num">6</span> Modalidad
            </h2>
            <div className="chips-row">
              {modalidadesData.map((mod) => (
                <button
                  key={mod.id_modalidad}
                  className={`chip-btn ${modalidad === mod.nombre ? "active" : ""}`}
                  onClick={() => setModalidad(mod.nombre)}
                >
                  {mod.nombre}
                </button>
              ))}
            </div>
          </section>

          {/* 7. Más Horas */}
          <section className="form-card">
            <h2>
              <span className="step-num">7</span> Más Horas
            </h2>
            <div className="chips-row">
              {[0, 1, 2, 3, 4, 5].map((hr) => (
                <button
                  key={hr}
                  className={`chip-btn ${horasExtra === hr ? "active" : ""}`}
                  onClick={() => setHorasExtra(hr)}
                >
                  {hr}h
                </button>
              ))}
            </div>
          </section>

          {/* 8. Mobiliario para tu evento */}
          <section className="form-card">
            <h2>
              <span className="step-num">8</span> Mobiliario para tu evento
            </h2>
            <div className="mobiliario-grid">
              {mobiliarioData.map((mob) => (
                <div
                  key={mob.id_mobiliario}
                  className={`mobiliario-card ${mobiliarioSeleccionado?.id_mobiliario === mob.id_mobiliario ? "selected" : ""}`}
                  onClick={() => setMobiliarioSeleccionado(mob)}
                >
                  <img
                    src={
                      mob.imagen ||
                      "https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&w=400&q=80"
                    }
                    alt={mob.nombre}
                  />
                  <div className="mob-info">
                    <h4>{mob.nombre}</h4>
                    <p>{mob.descripcion}</p>
                  </div>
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
                {transporteCosto === 0
                  ? "(Transporte Incluido)"
                  : `(Envío: $${transporteCosto})`}
              </p>
            </div>

            <div className="summary-block">
              <span className="summary-section-title">EXPERIENCIA BARFEST</span>
              <p>• {invitados} invitados</p>
              <p>
                • Paquete:{" "}
                <strong>{paqueteSeleccionado?.nombre_paquete}</strong>
              </p>
              <p>
                • Modalidad: <strong>{modalidad}</strong>
              </p>
              <p>
                • Mobiliario: <strong>{mobiliarioSeleccionado?.nombre}</strong>
              </p>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-line">
              <span>Paquete {paqueteSeleccionado?.nombre_paquete}</span>
              <span>${costoBasePaquete.toLocaleString()}</span>
            </div>

            {horasExtra > 0 && (
              <div className="summary-line">
                <span>Horas Extra ({horasExtra}h)</span>
                <span>${costoHoraExtra.toLocaleString()}</span>
              </div>
            )}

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

            {transporteCosto > 0 && (
              <div className="summary-line">
                <span>Costo de Transporte</span>
                <span>${transporteCosto.toLocaleString()}</span>
              </div>
            )}

            <div className="total-box">
              <span>TOTAL (ESTIMADO)</span>
              <span className="total-amount">
                $
                {totalConTransporte.toLocaleString(undefined, {
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>
            <p className="total-disclaimer">
              *El precio final está sujeto a disponibilidad, ubicación y
              servicios adicionales cotizados al momento de la reserva final.
            </p>

            <button
              className="btn-continuar-reserva"
              onClick={handleContinuarReserva}
            >
              CONTINUAR RESERVA
            </button>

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
