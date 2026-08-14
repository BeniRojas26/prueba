import React, {
  useState,
  useEffect,
  useRef,
} from "react";
import "./Cotizador.css";
import PresupuestoPDF from "./PresupuestoPDF";

import {
  User,
  Phone,
  Calendar,
  Mail,
  MessageCircle,
  Download,
  ShieldCheck,
  Martini,
} from "lucide-react";

const API_URL = "http://localhost:4000";

const normalizarNombre = (valor = "") =>
  valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const ordenarPaquetes = (lista) => {
  const orden = ["basico", "medium", "premium", "diamante"];

  return [...lista].sort((a, b) => {
    const indiceA = orden.findIndex((nombre) =>
      normalizarNombre(a.nombre_paquete).includes(nombre)
    );
    const indiceB = orden.findIndex((nombre) =>
      normalizarNombre(b.nombre_paquete).includes(nombre)
    );

    return (indiceA === -1 ? 99 : indiceA) - (indiceB === -1 ? 99 : indiceB);
  });
};

const ordenarModalidades = (lista) => {
  const prioridad = (modalidad) => {
    const nombre = normalizarNombre(modalidad.nombre);
    if (nombre.includes("bienvenida")) return 0;
    if (nombre.includes("4 hrs") || nombre.includes("4 horas")) return 1;
    if (nombre.includes("6 hrs") || nombre.includes("6 horas")) return 2;
    return 99;
  };

  return [...lista].sort((a, b) => prioridad(a) - prioridad(b));
};

export default function Cotizador() {
  const [loading, setLoading] = useState(true);

  const pdfRef = useRef(null);

  // ==============================
  // DATOS DE LA BASE DE DATOS
  // ==============================

  const [paquetes, setPaquetes] = useState([]);
  const [ciudades, setCiudades] = useState([]);
  const [modalidades, setModalidades] = useState([]);
  const [mobiliario, setMobiliario] = useState([]);
  const [cocteles, setCocteles] = useState([]);

  // ==============================
  // SELECCIONES
  // ==============================

  const [paqueteSeleccionado, setPaqueteSeleccionado] = useState(null);
  const [ciudadSeleccionada, setCiudadSeleccionada] = useState(null);
  const [modalidadSeleccionada, setModalidadSeleccionada] = useState(null);
  const [mobiliarioSeleccionado, setMobiliarioSeleccionado] =
    useState(null);

  const [horasSeleccionadas, setHorasSeleccionadas] = useState(4);
  const [horaPersonalizada, setHoraPersonalizada] = useState(false);

  // ==============================
  // DATOS DEL CLIENTE / EVENTO
  // ==============================

  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [fecha, setFecha] = useState("");
  const [tipoEvento, setTipoEvento] = useState("");
  const [invitados, setInvitados] = useState(55);

  // ==============================
  // RESULTADO DEL BACKEND / CÁLCULO
  // ==============================

  const [cotizacion, setCotizacion] = useState(null);
  const [calculando, setCalculando] = useState(false);

  const paquetesOrdenados = ordenarPaquetes(paquetes);
  const modalidadesOrdenadas = ordenarModalidades(modalidades).filter(
    (modalidad) => !normalizarNombre(modalidad.nombre).includes("personalizar")
  );

  // ==============================
  // CARGAR DATOS DEL COTIZADOR
  // ==============================

  useEffect(() => {
    cargarDatosCotizador();
  }, []);

  async function cargarDatosCotizador() {
    try {
      setLoading(true);

      const [
        respuestaPaquetes,
        respuestaCiudades,
        respuestaModalidades,
        respuestaMobiliario,
      ] = await Promise.all([
        fetch(`${API_URL}/cotizador/paquetes`),
        fetch(`${API_URL}/cotizador/ciudades`),
        fetch(`${API_URL}/cotizador/modalidades`),
        fetch(`${API_URL}/cotizador/mobiliario`),
      ]);

      if (
        !respuestaPaquetes.ok ||
        !respuestaCiudades.ok ||
        !respuestaModalidades.ok ||
        !respuestaMobiliario.ok
      ) {
        throw new Error("No se pudieron cargar los datos del cotizador.");
      }

      const datosPaquetes = await respuestaPaquetes.json();
      const datosCiudades = await respuestaCiudades.json();
      const datosModalidades = await respuestaModalidades.json();
      const datosMobiliario = await respuestaMobiliario.json();

      setPaquetes(datosPaquetes);
      setCiudades(datosCiudades);
      setModalidades(datosModalidades);
      setMobiliario(datosMobiliario);

      // Selecciones iniciales
      if (datosPaquetes.length > 0) {
        setPaqueteSeleccionado(ordenarPaquetes(datosPaquetes)[0]);
      }

      if (datosCiudades.length > 0) {
        setCiudadSeleccionada(datosCiudades[0]);
      }

      if (datosModalidades.length > 0) {
        setModalidadSeleccionada(
          ordenarModalidades(datosModalidades).find(
            (modalidad) => !normalizarNombre(modalidad.nombre).includes("personalizar")
          ) || datosModalidades[0]
        );
      }

      if (datosMobiliario.length > 0) {
        setMobiliarioSeleccionado(datosMobiliario[0]);
      }
    } catch (error) {
      console.error("Error cargando datos del cotizador:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!paqueteSeleccionado?.id_paquete) {
      setCocteles([]);
      return;
    }

    const cargarCoctelesDelPaquete = async () => {
      try {
        const respuesta = await fetch(
          `${API_URL}/cotizador/cocteles?id_paquete=${paqueteSeleccionado.id_paquete}&limite=9`
        );

        if (!respuesta.ok) throw new Error("No se pudieron cargar los cócteles.");
        setCocteles(await respuesta.json());
      } catch (error) {
        console.error("Error cargando ejemplos de cócteles:", error);
        setCocteles([]);
      }
    };

    cargarCoctelesDelPaquete();
  }, [paqueteSeleccionado?.id_paquete]);

  // ==============================
  // IDENTIFICAR MODALIDADES Y SELECCIÓN
  // ==============================

  const esBienvenida =
    modalidadSeleccionada?.nombre
      ?.toLowerCase()
      .includes("bienvenida");

  const seleccionarModalidad = (modalidad) => {
    setModalidadSeleccionada(modalidad);
    setHoraPersonalizada(false);

    const nombreModalidad = modalidad.nombre.toLowerCase();

    if (nombreModalidad.includes("bienvenida")) {
      return;
    }

    const horasEnNombre = nombreModalidad.match(/(\d+)\s*(hrs?|horas)/);

    setHorasSeleccionadas(
      horasEnNombre ? Number(horasEnNombre[1]) : 4
    );
  };

  // ==============================
  // LÓGICA LOCAL DE CÁLCULO
  // ==============================

  const calcularTotal = () => {
    if (!modalidadSeleccionada) return;

    if (esBienvenida) {
      // Si es bienvenida, calcula por piezas (o costo base de bienvenida)
      const precioPieza =
        modalidadSeleccionada.precio_pieza ||
        paqueteSeleccionado?.precio_bienvenida ||
        0;
      const cantidad = invitados >= 50 ? invitados : 50; // Mínimo 50 personas
      const nuevoSubtotal = cantidad * precioPieza;

      // Si no hay respuesta diferida del Backend, asigna el cálculo manual
      if (!cotizacion) {
        const ivaCalculado = nuevoSubtotal * 0.16;
        setCotizacion({
          totales: {
            subtotal: nuevoSubtotal,
            iva: ivaCalculado,
            total: nuevoSubtotal + ivaCalculado,
          },
        });
      }
    }
  };

  useEffect(() => {
    calcularTotal();
  }, [modalidadSeleccionada, paqueteSeleccionado, invitados]);

  // ==============================
  // CALCULAR COTIZACIÓN EN BACKEND
  // ==============================

  useEffect(() => {
    if (
      !paqueteSeleccionado ||
      !ciudadSeleccionada ||
      !modalidadSeleccionada ||
      !mobiliarioSeleccionado ||
      !invitados
    ) {
      return;
    }

    calcularCotizacionBackend();
  }, [
    paqueteSeleccionado,
    ciudadSeleccionada,
    modalidadSeleccionada,
    mobiliarioSeleccionado,
    horasSeleccionadas,
    invitados,
  ]);

  async function calcularCotizacionBackend() {
    try {
      setCalculando(true);

      const datos = {
        id_ciudad: ciudadSeleccionada.id_ciudad,
        id_paquete: paqueteSeleccionado.id_paquete,
        id_modalidad: modalidadSeleccionada.id_modalidad,
        horas: esBienvenida ? null : horasSeleccionadas,
        cantidad_invitados: invitados,
        id_mobiliario: mobiliarioSeleccionado.id_mobiliario,
      };

      const respuesta = await fetch(`${API_URL}/cotizador/calcular`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(datos),
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        console.error("Error del backend:", resultado);
        // Si el backend no calcula la bienvenida, cae en el fallback local
        calcularTotal();
        return;
      }

      setCotizacion(resultado);
    } catch (error) {
      console.error("Error calculando cotización:", error);
      calcularTotal();
    } finally {
      setCalculando(false);
    }
  }

  // ==============================
  // VALORES DEL RESULTADO
  // ==============================

  const subtotal = Number(cotizacion?.totales?.subtotal || 0);
  const iva = Number(cotizacion?.totales?.iva || 0);
  const total = Number(cotizacion?.totales?.total || 0);

  const costoTransporte =
    Number(ciudadSeleccionada?.costo_transporte || 0);

  const esOtraCiudad = normalizarNombre(ciudadSeleccionada?.nombre_ciudad) === "otro";

  // ==============================
  // CÓCTELES DEL PAQUETE SELECCIONADO
  // ==============================

  const coctelesDelPaquete = cocteles.filter((coctel) => {
    if (!paqueteSeleccionado) return false;

    const paquetesIds = Array.isArray(coctel.paquetes_ids)
      ? coctel.paquetes_ids.map(Number)
      : [];

    return paquetesIds.includes(
      Number(paqueteSeleccionado.id_paquete)
    );
  });

  // ==============================
  // CONTINUAR RESERVA
  // ==============================

  const validarCorreo = (correo) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
  };

  const handleContinuarReserva = async () => {
    if (
      !nombre.trim() ||
      !telefono.trim() ||
      !email.trim() ||
      !fecha ||
      !paqueteSeleccionado ||
      !ciudadSeleccionada ||
      !modalidadSeleccionada ||
      !mobiliarioSeleccionado
    ) {
      alert("Por favor completa la información del cotizador.");
      return;
    }

    if (!validarCorreo(email)) {
      alert("Por favor ingresa un correo electrónico válido.");
      return;
    }

    if (!cotizacion) {
      alert("Espera un momento mientras calculamos tu cotización.");
      return;
    }

    try {
      const partesNombre = nombre.trim().split(" ");

      const primerNombre = partesNombre[0] || "Cliente";
      const apellidoPaterno =
        partesNombre.slice(1).join(" ") || "Por definir";

      const datosSolicitud = {
        id_cliente: null,

        nombre: primerNombre,
        apellidos: apellidoPaterno,
        correo: email || "cliente@barfest.com",
        telefono: telefono,

        id_paquete: paqueteSeleccionado.id_paquete,
        id_ciudad: ciudadSeleccionada.id_ciudad,
        id_modalidad: modalidadSeleccionada.id_modalidad,
        id_mobiliario: mobiliarioSeleccionado.id_mobiliario,

        cantidad_personas: invitados,
        fecha_evento: fecha,
        tipo_evento: tipoEvento,

        horas: esBienvenida ? null : horasSeleccionadas,

        total_estimado: total,
      };

      const respuesta = await fetch(`${API_URL}/solicitudes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(datosSolicitud),
      });

      const data = await respuesta.json();

      if (respuesta.ok || data?.id_solicitud) {
        const idSolicitud = data?.id_solicitud || "generado";

        alert(
          `¡Cotización enviada con éxito! Folio #${idSolicitud}. Nos pondremos en contacto contigo pronto.`
        );
      } else {
        alert(
          "Error al enviar la solicitud: " +
            (data?.mensaje || "Error inesperado")
        );
      }
    } catch (error) {
      console.error("Error enviando solicitud:", error);

      alert(
        "No se pudo conectar con el servidor. Verifica que el Backend esté corriendo en el puerto 4000."
      );
    }
  };

  // ==============================
  // CARGANDO
  // ==============================

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "18px",
        }}
      >
        Cargando cotizador...
      </div>
    );
  }

  // ==============================
  // RENDER
  // ==============================

  return (
    <div className="cotizador-page">
      {/* HEADER */}

      <header className="cotizador-header">
        <div className="cotizador-logo" aria-label="Barfest Mixology">
          <Martini className="cotizador-logo-icon" size={25} strokeWidth={1.6} />
          <span>
            <strong>BARFEST</strong>
            <small>MIXOLOGY</small>
          </span>
        </div>

        <div className="cotizador-title">
          <h1>Cotiza tu evento</h1>

          <p>
            Obtén un precio estimado al instante y personaliza tu experiencia Barfest.
          </p>
        </div>


        <button
          type="button"
          className="btn-volver"
          onClick={() => window.history.back()}
        >
          <span>←</span> Volver al inicio
        </button>
      </header>

      


      <div className="cotizador-layout">
        {/* =========================================
            COLUMNA IZQUIERDA
        ========================================= */}

        <div className="cotizador-form-section">
          {/* 1. INFORMACIÓN DEL EVENTO */}

          <section className="form-card">
            <h2>
              <span className="step-num">1</span>
              Información del evento
            </h2>

            <div className="inputs-grid">
              <div className="input-group">
                <label>NOMBRE DEL CLIENTE</label>

                <div className="input-with-icon">
                  <User size={16} />

                  <input
                    type="text"
                    value={nombre}
                    placeholder="Ej. Juan Pérez"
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
                    placeholder="Ej. 222 123 4567"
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
                    placeholder="Ej. juan@correo.com"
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

          {/* 2. TIPO DE EVENTO */}

          <section className="form-card">
            <h2>
              <span className="step-num">2</span>
              Tipo de evento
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
                  className={`chip-btn ${tipoEvento === tipo ? "active" : ""
                    }`}
                  onClick={() => setTipoEvento(tipo)}
                >
                  {tipo.toUpperCase()}
                </button>
              ))}
            </div>
          </section>

          {/* 3. INVITADOS */}

          <section
            className="form-card"
            style={{
              padding: "16px 20px",
              minHeight: "auto",
            }}
          >
            <h2>
              <span className="step-num">3</span>
              Número de invitados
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
                onChange={(e) =>
                  setInvitados(Number(e.target.value))
                }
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
                ¿Tu evento es para menos de 20 personas? Contáctanos
                para una cotización personalizada.
              </p>
            </div>
          </section>

          {/* 4. CIUDAD */}

          <section className="form-card">
            <h2>
              <span className="step-num">4</span>
              Ciudad del evento
            </h2>

            <div className="cities-grid">
              {ciudades.map((ciudad) => (
                <button
                  key={ciudad.id_ciudad}
                  type="button"
                  className={`city-btn ${ciudadSeleccionada?.id_ciudad ===
                      ciudad.id_ciudad
                      ? "active"
                      : ""
                    }`}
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

                  <span>{ciudad.nombre_ciudad}</span>
                </button>
              ))}
            </div>

            {ciudadSeleccionada && (
              <div className={`transport-notice ${esOtraCiudad ? "notice-alert" : costoTransporte > 0 ? "notice-warning" : ""}`}>
                <svg
                  className="notice-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect
                    width="16"
                    height="13"
                    x="1"
                    y="6"
                    rx="2"
                  />

                  <path d="M17 9h4l3 4v6h-2" />

                  <circle cx="7" cy="19" r="2" />
                  <circle cx="17" cy="19" r="2" />
                </svg>

                <div>
                  {esOtraCiudad ? (
                    <p>
                      <strong>Transporte por confirmar:</strong>{" "}
                      No está considerado en esta cotización. Ponte en contacto con nosotros para confirmar cobertura y costo.
                    </p>
                  ) : costoTransporte === 0 ? (
                    <p>
                      <strong>Transporte incluido:</strong>{" "}
                      Tu evento está dentro de nuestra zona de
                      cobertura sin costo adicional.
                    </p>
                  ) : (
                    <p>
                      <strong>Transporte considerado:</strong>{" "}
                      Se aplica cargo por viáticos de traslado a{" "}
                      {ciudadSeleccionada.nombre_ciudad}.
                    </p>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* 5. PAQUETE */}
          <section className="form-card">
            <h2>
              <span className="step-num">5</span>
              Selecciona tu paquete
            </h2>

            <div className="packages-grid-selector">
              {paquetesOrdenados.map((pkg) => (
                <div
                  key={pkg.id_paquete}
                  className={`package-select-card ${
                    paqueteSeleccionado?.id_paquete === pkg.id_paquete ? "selected" : ""
                  }`}
                  onClick={() => setPaqueteSeleccionado(pkg)}
                >
                  <div className="pkg-img-wrapper">
                    {pkg.imagen ? (
                      <img
                        src={pkg.imagen.startsWith("http") ? pkg.imagen : `${API_URL}${pkg.imagen}`}
                        alt={pkg.nombre_paquete}
                        className="pkg-thumb"
                      />
                    ) : (
                      <div className="pkg-thumb pkg-thumb-placeholder">
                        BARFEST
                      </div>
                    )}
                  </div>

                  <div className="pkg-info">
                    <h3>{pkg.nombre_paquete}</h3>
                    {pkg.precio_base && (
                      <div className="pkg-price-tag">
                        DESDE <strong>${pkg.precio_base}</strong> /PAX
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* VISTA PREVIA DE CÓCTELES (SOLO IMÁGENES COMPACTAS) */}
            <div className="cocteles-preview-section">
              <h4 className="cocteles-title-small">
                COCTELES INCLUIDOS EN {paqueteSeleccionado?.nombre_paquete?.toUpperCase() || "TU PAQUETE"} (EJEMPLOS)
              </h4>

              {coctelesDelPaquete.length === 0 ? (
                <p className="cocteles-empty-text">
                  Selecciona un paquete para visualizar los cócteles incluidos.
                </p>
              ) : (
                <div className="cocteles-horizontal-list">
                  {coctelesDelPaquete.slice(0, 10).map((coctel, index) => (
                    <div key={coctel.id || index} className="coctel-thumb-card">
                      {coctel.imagen ? (
                        <img
                          src={
                            coctel.imagen.startsWith("http")
                              ? coctel.imagen
                              : `${API_URL}${coctel.imagen}`
                          }
                          alt={coctel.nombre}
                        />
                      ) : (
                        <span style={{ fontSize: "20px" }}>🍸</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div> 
          </section>

          {/* 6. MODALIDAD */}
          <section className="form-card">
            <h2>
              <span className="step-num">6</span>
              Modalidad
            </h2>

            <div className="modalidad-grid">
              {modalidadesOrdenadas.map((modalidad) => {
                  const bienvenida = modalidad.nombre
                    ?.toLowerCase()
                    .includes("bienvenida");

                  const activo =
                    !horaPersonalizada &&
                    modalidadSeleccionada?.id_modalidad === modalidad.id_modalidad;

                  return (
                    <div
                      key={modalidad.id_modalidad}
                      className={`modalidad-card ${activo ? "selected" : ""}`}
                      onClick={() => seleccionarModalidad(modalidad)}
                    >
                      <input
                        type="radio"
                        name="modalidad"
                        checked={activo}
                        readOnly
                      />
                      <div className="modalidad-info">
                        <span className="modalidad-title">
                          {modalidad.nombre}
                        </span>
                        {bienvenida ? (
                          <span className="modalidad-subtitle">
                            Mínimo 50 piezas
                          </span>
                        ) : (
                          modalidad.descripcion && (
                            <span className="modalidad-subtitle">
                              {modalidad.descripcion}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* SECCIÓN + MÁS HORAS */}
            {!esBienvenida && modalidadSeleccionada && (
              <div className="mas-horas-container">
                <h3 className={horaPersonalizada ? "horas-extra-activa" : ""}>
                  + Más horas{horaPersonalizada ? ` · ${horasSeleccionadas}h seleccionado` : ""}
                </h3>
                <div className="horas-pills">
                  {[3, 5, 7, 8, 9, 10].map((hora) => (
                    <button
                      key={hora}
                      type="button"
                      className={`pill-btn ${
                        horasSeleccionadas === hora ? "active" : ""
                      }`}
                      onClick={() => {
                        setHorasSeleccionadas(hora);
                        setHoraPersonalizada(![4, 6].includes(hora));
                      }}
                    >
                      {hora}h
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* 7. MOBILIARIO */}
          <section className="form-card">
            <h2>
              <span className="step-num">7</span>
              Mobiliario para tu evento
            </h2>
            <div className="mobiliario-grid">
              {mobiliario.map((mob) => {
                const seleccionado =
                  mobiliarioSeleccionado?.id_mobiliario ===
                  mob.id_mobiliario;
                return (
                  <div
                    key={mob.id_mobiliario}
                    className={`mobiliario-card ${
                      seleccionado ? "selected" : ""
                    }`}
                    onClick={() => setMobiliarioSeleccionado(mob)}
                  >
                    <div className="mob-img-wrapper">
                      {mob.imagen ? (
                        <img
                          src={mob.imagen}
                          alt={mob.titulo}
                        />
                      ) : (
                        <div className="mob-image-placeholder">
                          BARFEST
                        </div>
                      )}

                      {Number(mob.costo) > 0 ? (
                        <span className="badge-precio-extra">
                          +$
                          {Number(mob.costo).toLocaleString("es-MX")}{" "}
                          MXN
                        </span>
                      ) : (
                        <span className="badge-incluido">
                          Incluido
                        </span>
                      )}
                    </div>

                    <div className="mob-info">
                      <h4>{mob.titulo}</h4>

                      <p className="mob-capacidad">
                        Capacidad: {mob.capacidad_personas || 0} personas
                      </p>

                      <span
                        className={`mob-disponibilidad ${
                          mob.disponibilidad === "Disponible"
                            ? "disponible"
                            : "sujeto"
                        }`}
                      >
                        {mob.disponibilidad === "Disponible"
                          ? "✓ Disponible"
                          : mob.disponibilidad}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* =========================================
            COLUMNA DERECHA (RESUMEN LATERAL)
        ========================================= */}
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
                <strong>Tipo de Evento:</strong>{" "}
                {tipoEvento || "Por definir"}
              </p>
            </div>

            {/* CIUDAD */}
            <div className="summary-block">
              <span className="summary-section-title">
                CIUDAD DEL EVENTO
              </span>

              <p className="summary-highlight">
                {ciudadSeleccionada?.nombre_ciudad || "No seleccionada"}

                {ciudadSeleccionada &&
                  esOtraCiudad && (
                    <span> (Transporte por confirmar)</span>
                  )}

                {ciudadSeleccionada &&
                  !esOtraCiudad && Number(ciudadSeleccionada.costo_transporte) === 0 && (
                    <span> (Transporte incluido)</span>
                  )}

                {ciudadSeleccionada &&
                  !esOtraCiudad && Number(ciudadSeleccionada.costo_transporte) > 0 && (
                    <span> (Transporte incluido en la cuenta)</span>
                  )}
              </p>
            </div>

            <div className="summary-block">
              <span className="summary-section-title">TRANSPORTE</span>
              <div className="summary-flex-row">
                <span>{esOtraCiudad ? "Por confirmar" : "Costo de traslado"}</span>
                <strong className={esOtraCiudad ? "transport-cost-pending" : ""}>
                  {esOtraCiudad
                    ? "Contáctanos"
                    : `$${costoTransporte.toLocaleString("es-MX", { minimumFractionDigits: 2 })}`}
                </strong>
              </div>
            </div>

            {/* EXPERIENCIA BARFEST */}
            <div className="summary-block">
              <span className="summary-section-title">
                EXPERIENCIA BARFEST
              </span>
              <p>• {invitados || 0} invitados</p>

              {/* CALIDAD / PAQUETE (ORDENADO: BASIC, MEDIUM, PREMIUM, DIAMANTE) */}
              <div className="summary-selector-group">
                <span className="summary-sublabel">
                  Selecciona la calidad de tu experiencia
                </span>
                <div className="summary-toggle-buttons">
                  {paquetesOrdenados.map((pkg) => {
                      const activo =
                        paqueteSeleccionado?.id_paquete === pkg.id_paquete;
                      return (
                        <button
                          key={pkg.id_paquete}
                          type="button"
                          className={
                            activo ? "summary-btn active" : "summary-btn"
                          }
                          onClick={() => setPaqueteSeleccionado(pkg)}
                        >
                          {pkg.nombre_paquete}
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* MODALIDAD EN RESUMEN (SIN 'PERSONALIZAR TU SERVICIO') */}
              <div className="summary-selector-group">
                <span className="summary-sublabel">
                  Selecciona la modalidad de tu experiencia
                </span>

                <div className="summary-toggle-buttons vertical">
                  {modalidadesOrdenadas.map((modalidad) => {
                      const activo =
                        modalidadSeleccionada?.id_modalidad ===
                        modalidad.id_modalidad;

                      return (
                        <button
                          key={modalidad.id_modalidad}
                          type="button"
                          className={
                            activo ? "summary-btn active" : "summary-btn"
                          }
                          onClick={() => seleccionarModalidad(modalidad)}
                        >
                          {modalidad.nombre}
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>

            {/* MOBILIARIO */}
            <div className="summary-block">
              <span className="summary-section-title">
                MOBILIARIO
              </span>

              <div className="summary-flex-row">
                <span>
                  {mobiliarioSeleccionado?.titulo || "Ninguno"}
                </span>

                <strong>
                  $
                  {Number(
                    cotizacion?.extras?.mobiliario?.costo || 0
                  ).toLocaleString("es-MX")}
                </strong>
              </div>
            </div>

            {/* SUBTOTAL */}
            <div className="summary-subtotal-box">
              <span>SUBTOTAL</span>

              <span className="subtotal-amount">
                $
                {subtotal.toLocaleString("es-MX", {
                  minimumFractionDigits: 2,
                })}
              </span>
            </div>

            {/* TOTALES */}
            <div className="summary-totals-block">
              <div className="summary-flex-row">
                <span>IVA (16%)</span>

                <span>
                  $
                  {iva.toLocaleString("es-MX", {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>

              <div className="summary-total-final">
                <span className="summary-sublabel-bold">
                  TOTAL ESTIMADO
                </span>

                <h2 className="total-amount-left">
                  $
                  {total.toLocaleString("es-MX", {
                    minimumFractionDigits: 2,
                  })}
                </h2>
              </div>

              <p className="summary-disclaimer">
                * El precio puede variar según disponibilidad,
                ubicación y servicios adicionales solicitados
                al momento de la reserva formal.
              </p>

              {/* BOTONES DE ACCIÓN */}
              <div className="summary-actions-stack">
                <button
                  type="button"
                  className="btn-continuar-reserva"
                  onClick={handleContinuarReserva}
                  disabled={!cotizacion || calculando}
                >
                  CONTINUAR RESERVA
                </button>
                <a
                  href={`https://wa.me/522221234567?text=Hola,%20me%20interesa%20una%20cotización%20para%20un%20evento%20de%20${invitados}%20personas.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp"
                >
                  <MessageCircle size={18} />
                  CONTACTAR POR WHATSAPP
                </a>
                <button
                  type="button"
                  className="btn-download-pdf"
                  onClick={() => {
                    if (!cotizacion) {
                      alert(
                        "Espera un momento mientras calculamos tu cotización."
                      );
                      return;
                    }
                    if (pdfRef.current) {
                      pdfRef.current.generarPDF();
                    } else {
                      alert("No se pudo preparar el PDF.");
                    }
                  }}
                  disabled={!cotizacion || calculando}
                >
                  <Download size={18} />
                  {calculando ? "CALCULANDO..." : "DESCARGAR PDF"}
                </button>
              </div>

              {/* INFORMACIÓN */}
              <div className="cotizacion-info-card">
                <ShieldCheck
                  size={20}
                  className="info-icon"
                />
                <div>
                  <h4>Cotización sin compromiso</h4>
                  <p>
                    Este documento es informativo. No
                    representa un cargo inmediato y tiene una
                    validez de 15 días naturales.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================
          PDF
      ========================================= */}
      <div
        style={{
          position: "absolute",
          left: "-9999px",
          top: "-9999px",
        }}
      >
        <PresupuestoPDF
          ref={pdfRef}
          datosCotizacion={{
            cliente: nombre,
            telefono: telefono,
            fechaEvento: fecha,
            ciudad: ciudadSeleccionada?.nombre_ciudad || "",
            invitados: invitados,
            tipoEvento: tipoEvento,
            mobiliarioSeleccionado:
              mobiliarioSeleccionado?.titulo || "",
            paqueteSeleccionado:
              paqueteSeleccionado?.nombre_paquete || "Sin paquete",
            idPaqueteSeleccionado:
              paqueteSeleccionado?.id_paquete || "",
            paquetes: paquetesOrdenados,
            modalidad: modalidadSeleccionada?.nombre || "",
            horasElegidas: horasSeleccionadas,
            esBienvenida: esBienvenida,
            subtotal: subtotal,
            iva: iva,
            total: total,
          }}
        />
      </div>
    </div>
  );
}
