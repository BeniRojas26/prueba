import { useState, useEffect } from "react";
import "./Cotizador.css";
import PresupuestoPDF from "./PresupuestoPDF";
import api from "../../api/axios.js";

import {
  User,
  Phone,
  Calendar,
  Mail,
  ArrowLeft,
  MessageCircle,
  Download,
  ShieldCheck,
  Wine,
} from "lucide-react";

export default function Cotizador() {
  const [paquetes, setPaquetes] = useState([]);
  const [cocteles, setCocteles] = useState([]);
  const [tarifasPaquete, setTarifasPaquete] = useState([]);

  // Estados de Configuración de Servicio
  const [modalidadTipo, setModalidadTipo] = useState("horas"); // 'bienvenida' | 'horas'
  const [horasSeleccionadas, setHorasSeleccionadas] = useState(4);

  // Datos del Cliente y Evento
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [fecha, setFecha] = useState("");
  const [tipoEvento, setTipoEvento] = useState("Boda");
  const [invitados, setInvitados] = useState(55);
  const [ciudadSeleccionada, setCiudadSeleccionada] = useState(null);
  const [paqueteSeleccionado, setPaqueteSeleccionado] = useState(null);
  const [mobiliarioSeleccionado, setMobiliarioSeleccionado] = useState(null);

  useEffect(() => {
    cargarDatosIniciales();
  }, []);

  // Efecto para cargar las tarifas dinámicas cuando cambia el paquete seleccionado
  useEffect(() => {
    if (paqueteSeleccionado?.id_paquete) {
      cargarTarifasPorPaquete(paqueteSeleccionado.id_paquete);
    }
  }, [paqueteSeleccionado]);

  const cargarDatosIniciales = async () => {
    try {
      const [resPaquetes, resCocteles] = await Promise.all([
        api.get("/paquetes").catch(() => ({ data: [] })),
        api.get("/cocteles").catch(() => ({ data: [] }))
      ]);

      const normalizeList = (data) => {
        if (Array.isArray(data)) return data;
        if (Array.isArray(data?.data)) return data.data;
        return [];
      };

      const listaPaquetes = normalizeList(resPaquetes.data);
      
      const ordenPaquetes = ["Básico", "Medium", "Premium", "Diamante"];
      const paquetesOrdenados = [...listaPaquetes].sort((a, b) => {
        const indexA = ordenPaquetes.indexOf(a.nombre_paquete);
        const indexB = ordenPaquetes.indexOf(b.nombre_paquete);
        return (indexA === -1 ? 99 : indexA) - (indexB === -1 ? 99 : indexB);
      });

      const listaCocteles = normalizeList(resCocteles.data).map((c) => ({
        ...c,
        id: c.id ?? c.id_coctel,
        nombre: c.nombre ?? c.nombre_coctel ?? "Sin nombre",
        imagen: c.imagen ?? "",
        paquetes_ids: Array.isArray(c.paquetes_ids) ? c.paquetes_ids.map(Number) : []
      }));

      setPaquetes(paquetesOrdenados);
      setCocteles(listaCocteles);

      if (paquetesOrdenados.length > 0 && !paqueteSeleccionado) {
        setPaqueteSeleccionado(paquetesOrdenados[0]);
      }
    } catch (error) {
      console.error("Error cargando datos del cotizador:", error);
    }
  };

  const cargarTarifasPorPaquete = async (idPaquete) => {
    try {
      const res = await api.get(`/tarifas/${idPaquete}`);
      const dataTarifas = Array.isArray(res.data) ? res.data : [];
      setTarifasPaquete(dataTarifas);
    } catch (error) {
      console.error("Error al obtener tarifas del paquete:", error);
      setTarifasPaquete([]);
    }
  };

  const seleccionarModalidad = (tipo, horas = 4) => {
    if (tipo === "bienvenida") {
      setModalidadTipo("bienvenida");
    } else {
      setModalidadTipo("horas");
      setHorasSeleccionadas(horas);
    }
  };

  const calcularSubtotal = () => {
    if (!paqueteSeleccionado) return 0;

    let precioPersona = 0;

    if (modalidadTipo === "bienvenida") {
      precioPersona = Number(paqueteSeleccionado.precio_bienvenida) || 0;
    } else {
      // Buscar el precio de manera dinámica según las horas seleccionadas en la tabla tarifas_paquetes
      const tarifaEncontrada = tarifasPaquete.find(
        (t) => Number(t.horas) === Number(horasSeleccionadas)
      );

      if (tarifaEncontrada) {
        precioPersona = Number(tarifaEncontrada.precio) || 0;
      } else {
        // Fallback dinámico usando los campos tradicionales si no encuentra registro en la tabla específica
        if (horasSeleccionadas === 4) {
          precioPersona = Number(paqueteSeleccionado.precio_4_horas) || 0;
        } else if (horasSeleccionadas >= 6) {
          precioPersona = Number(paqueteSeleccionado.precio_6_horas) || 0;
        }
      }
    }

    return invitados * precioPersona;
  };

  const subtotalBase = calcularSubtotal();
  const costoMobiliarioExtra = mobiliarioSeleccionado?.precioExtra || 0;

  const subtotal = subtotalBase + costoMobiliarioExtra;
  const iva = subtotal * 0.16;
  const transporteCosto = 0;
  const totalConTransporte = subtotal + iva + transporteCosto;

  const handleContinuarReserva = async () => {
    try {
      const partesNombre = nombre.trim().split(" ");
      const primerNombre = partesNombre[0] || "Cliente";
      const apellidoPaterno = partesNombre.slice(1).join(" ") || "Por definir";

      const datosCotizador = {
        id_cliente: null,
        nombre: primerNombre,
        apellidos: apellidoPaterno,
        correo: email,
        telefono: telefono,
        id_paquete: paqueteSeleccionado?.id_paquete,
        cantidad_personas: invitados,
        fecha_evento: fecha,
        horas_extra: horasSeleccionadas > 4 ? horasSeleccionadas - 4 : 0,
        total_estimado: totalConTransporte,
      };

      const res = await api.post("/solicitudes", datosCotizador);
      const data = res.data;

      if (res.status === 200 || res.status === 201 || data?.id_solicitud) {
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
        "No se pudo conectar con el servidor. Verifica que el Backend esté corriendo.",
      );
    }
  };

  const pkgActual = paqueteSeleccionado || paquetes[0];
  const idPaqueteActual = Number(pkgActual?.id_paquete);
  
  const coctelesFiltradosDelPaquete = cocteles.filter((coctel) =>
    Array.isArray(coctel.paquetes_ids) && coctel.paquetes_ids.includes(idPaqueteActual)
  );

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

          {/* 3. Número de invitados (De 5 en 5) */}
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
                step="5"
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
              </div>
            )}
          </div>

          {/* 5. SELECCIONA TU PAQUETE Y MUESTRA SUS CÓCTELES */}
          <div className="form-card">
            <h2>
              <span className="step-num">5</span> Selecciona tu paquete
            </h2>
            <div className="packages-grid-selector">
              {paquetes.map((pkg) => (
                <div
                  key={pkg.id_paquete}
                  className={`package-select-card ${
                    paqueteSeleccionado?.id_paquete === pkg.id_paquete
                      ? "selected"
                      : ""
                  }`}
                  onClick={() => setPaqueteSeleccionado(pkg)}
                >
                  {pkg.popular && (
                    <span className="popular-badge-mini">MÁS POPULAR</span>
                  )}

                  <div className="pkg-img-wrapper">
                    <img
                      src={pkg.imagen}
                      alt={pkg.nombre_paquete}
                      className="pkg-thumb"
                    />
                    <h3>{pkg.nombre_paquete}</h3>
                  </div>
                  <div className="pkg-info">
                    <h3>{pkg.nombre_paquete}</h3>
                  </div>
                </div>
              ))}
            </div>

            {/* CÓCTELES DISPONIBLES EN EL PAQUETE SELECCIONADO */}
            <div className="cocteles-preview-section">
              <h4>
                CÓCTELES INCLUIDOS EN{" "}
                {pkgActual?.nombre_paquete?.toUpperCase()}
              </h4>

              {coctelesFiltradosDelPaquete.length === 0 ? (
                <p style={{ fontSize: "12px", color: "#888", marginTop: "10px" }}>
                  No hay cócteles específicos asignados a este paquete todavía.
                </p>
              ) : (
                <div className="cocteles-grid">
                  {coctelesFiltradosDelPaquete.map((coctel) => (
                    <div
                      key={coctel.id}
                      className="coctel-card-item"
                      title={coctel.nombre}
                    >
                      {coctel.imagen ? (
                        <img src={coctel.imagen} alt={coctel.nombre} />
                      ) : (
                        <Wine size={24} color="#888" />
                      )}
                      <span style={{ fontSize: "10px", fontWeight: "600", marginTop: "4px", textAlign: "center" }}>
                        {coctel.nombre}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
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
                <strong>Tipo de Evento:</strong> {tipoEvento ? tipoEvento.toUpperCase() : "Por definir"}
              </p>
            </div>

            {/* CIUDAD DEL EVENTO */}
            <div className="summary-block">
              <span className="summary-section-title">CIUDAD DEL EVENTO</span>
              <p className="summary-highlight">
                {ciudadSeleccionada
                  ? `${ciudadSeleccionada} ${transporteCosto === 0 ? "(Transporte incluido)" : ""}`
                  : "No seleccionada"}
              </p>
            </div>

            {/* EXPERIENCIA BARFEST */}
            <div className="summary-block">
              <span className="summary-section-title">EXPERIENCIA BARFEST</span>
              <p>• {invitados || 0} invitados ({horasSeleccionadas} hrs seleccionadas)</p>

              {/* Selector de Calidad (Paquete) */}
              <div className="summary-selector-group">
                <span className="summary-sublabel">
                  Selecciona la calidad de tu experiencia
                </span>
                <div className="summary-toggle-buttons">
                  {paquetes.map((pkg) => {
                    const active =
                      paqueteSeleccionado?.id_paquete === pkg.id_paquete;
                    return (
                      <button
                        key={pkg.id_paquete}
                        type="button"
                        className={
                          active ? "summary-btn active" : "summary-btn"
                        }
                        onClick={() => setPaqueteSeleccionado(pkg)}
                      >
                        {pkg.nombre_paquete}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selector de Modalidad */}
              <div className="summary-selector-group">
                <div className="summary-toggle-buttons vertical">
                  <button
                    type="button"
                    className={`summary-btn ${modalidadTipo === "bienvenida" ? "active" : ""}`}
                    onClick={() => seleccionarModalidad("bienvenida")}
                  >
                    CÓCTEL DE BIENVENIDA
                  </button>
                  <button
                    type="button"
                    className={`summary-btn ${modalidadTipo === "horas" && horasSeleccionadas === 4 ? "active" : ""}`}
                    onClick={() => seleccionarModalidad("horas", 4)}
                  >
                    4 HRS ILIMITADAS
                  </button>
                  <button
                    type="button"
                    className={`summary-btn ${modalidadTipo === "horas" && horasSeleccionadas === 6 ? "active" : ""}`}
                    onClick={() => seleccionarModalidad("horas", 6)}
                  >
                    6 HRS ILIMITADAS
                  </button>
                </div>
              </div>
            </div>

            {/* MOBILIARIO */}
            <div className="summary-block">
              <span className="summary-section-title">MOBILIARIO</span>
              <div className="summary-flex-row">
                <span>{mobiliarioSeleccionado?.nombre || "Ninguno"}</span>
              </div>
            </div>

            {/* TOTAL ESTIMADO Y BOTONES */}
            <div className="summary-totals-block">
              {/* DESGLOSE DE PRECIOS CON DATOS REALES */}
              <div className="summary-price-row">
                <span>Subtotal base:</span>
                <strong>${subtotalBase.toLocaleString("es-MX", { minimumFractionDigits: 2 })}</strong>
              </div>
              <div className="summary-price-row">
                <span>IVA (16%):</span>
                <strong>${iva.toLocaleString("es-MX", { minimumFractionDigits: 2 })}</strong>
              </div>
              <div className="summary-price-row total">
                <span>Total Estimado:</span>
                <strong>${totalConTransporte.toLocaleString("es-MX", { minimumFractionDigits: 2 })} MXN</strong>
              </div>

              <p className="summary-disclaimer">
                * El precio se calculará y enviará de acuerdo con los requerimientos específicos de tu evento.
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
            paqueteSeleccionado:
              paqueteSeleccionado?.nombre_paquete || "Sin paquete",
            horasElegidas: horasSeleccionadas,
            esBienvenida: modalidadTipo === "bienvenida",
          }}
        />
      </div>
    </div>
  );
}