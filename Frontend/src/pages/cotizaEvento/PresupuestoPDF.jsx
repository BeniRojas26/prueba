import React, {
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import html2pdf from "html2pdf.js";
import "./PresupuestoPDF.css";

const PresupuestoPDF = forwardRef(
  ({ datosCotizacion }, ref) => {
    const pdfRef = useRef(null);

    // ==========================================
    // GENERAR PDF
    // ==========================================
    const generarPDF = async () => {
      if (!pdfRef.current) {
        console.error(
          "No se encontró el contenido del PDF"
        );
        return;
      }

      try {
        const opciones = {
          margin: [8, 8, 8, 8],

          filename: `Presupuesto-${
            datosCotizacion?.folio || "Barfest"
          }.pdf`,

          image: {
            type: "jpeg",
            quality: 0.98,
          },

          html2canvas: {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: "#ffffff",
          },

          jsPDF: {
            unit: "mm",
            format: "a4",
            orientation: "portrait",
          },

          pagebreak: {
            mode: ["css", "legacy"],
          },
        };

        await html2pdf()
          .set(opciones)
          .from(pdfRef.current)
          .save();
      } catch (error) {
        console.error(
          "Error generando PDF:",
          error
        );

        alert(
          "No se pudo generar el PDF."
        );
      }
    };

    // ==========================================
    // EXPONER generarPDF AL PADRE
    // ==========================================
    useImperativeHandle(ref, () => ({
      generarPDF,
    }));

    // ==========================================
    // DATOS
    // ==========================================
    const {
      cliente = "Juan Pérez",
      telefono = "222 123 4567",
      fechaEvento = "18 de agosto de 2026",
      ciudad = "Puebla",
      transporteNota = "(Transporte incluido)",
      invitados = 55,
      tipoEvento = "Boda",

      mobiliarioSeleccionado = "Black Onyx",

      paqueteSeleccionado = "PREMIUM",

      horasElegidas = 6,

      esBienvenida = false,

      folio = "BF-2026-00125",

      fechaEmision = "20/06/2026",

      vigencia = "15 días",
    } = datosCotizacion || {};

    // ==========================================
    // TARIFARIO
    // ==========================================
    const tarifario = {
      BASICA: {
        bienvenida: 52,
        hrs4: 130,
        hrs6: 165,
      },

      MEDIUM: {
        bienvenida: 72,
        hrs4: 190,
        hrs6: 240,
      },

      PREMIUM: {
        bienvenida: 107,
        hrs4: 290,
        hrs6: 370,
      },

      DIAMANTE: {
        bienvenida: 160,
        hrs4: 410,
        hrs6: 660,
      },
    };

    const listaPaquetes = [
      {
        key: "BASICA",
        nombre: "BÁSICA",
      },

      {
        key: "MEDIUM",
        nombre: "MEDIUM",
      },

      {
        key: "PREMIUM",
        nombre: "PREMIUM",
      },

      {
        key: "DIAMANTE",
        nombre: "DIAMANTE",
        icon: "💎",
      },
    ];

    // ==========================================
    // PAQUETE SELECCIONADO
    // ==========================================
    const paqueteActual =
      String(paqueteSeleccionado || "")
        .trim()
        .toUpperCase();

    // ==========================================
    // MODALIDAD
    // ==========================================
    const textoModalidad = esBienvenida
      ? "BIENVENIDA (50 PIEZAS MIN)"
      : `${horasElegidas} HORAS ILIMITADAS`;

    // ==========================================
    // RENDER
    // ==========================================
    return (
      <div
        ref={pdfRef}
        className="presupuesto-pdf"
      >
        <div
          className="pdf-container"
          id="presupuesto-pdf-template"
        >

          {/* =====================================
              ENCABEZADO
          ====================================== */}

          <header className="pdf-header">

            <div className="pdf-logo-brand">
              <div className="pdf-logo-icon">
                🍸
              </div>

              <div className="pdf-logo-text">
                <h2>BARFEST</h2>
                <span>MIXOLOGY</span>
              </div>
            </div>

            <div className="pdf-main-title">
              <h1>PRESUPUESTO</h1>
              <p>PERSONALIZADO</p>
            </div>

            <div className="pdf-meta-info">
              <p>
                📄 Folio:{" "}
                <strong>{folio}</strong>
              </p>

              <p>
                📅 Emisión: {fechaEmision}
              </p>

              <p>
                ⏱️ Vigencia: {vigencia}
              </p>
            </div>

          </header>

          {/* =====================================
              INFORMACIÓN DEL EVENTO
          ====================================== */}

          <section className="pdf-card pdf-card-info">

            <h3 className="pdf-card-title">
              INFORMACIÓN DEL EVENTO
            </h3>

            <hr className="pdf-divider" />

            <div className="pdf-info-grid">

              <div className="pdf-info-item">
                <span className="pdf-info-icon">
                  👤
                </span>

                <div>
                  <label>CLIENTE</label>
                  <strong>{cliente || "Por definir"}</strong>
                </div>
              </div>

              <div className="pdf-info-item">
                <span className="pdf-info-icon">
                  📅
                </span>

                <div>
                  <label>FECHA DEL EVENTO</label>
                  <strong>
                    {fechaEvento || "Por definir"}
                  </strong>
                </div>
              </div>

              <div className="pdf-info-item">
                <span className="pdf-info-icon">
                  👥
                </span>

                <div>
                  <label>
                    NÚMERO DE INVITADOS
                  </label>

                  <strong>
                    {invitados} personas
                  </strong>
                </div>
              </div>

              <div className="pdf-info-item">
                <span className="pdf-info-icon">
                  📞
                </span>

                <div>
                  <label>TELÉFONO</label>

                  <strong>
                    {telefono || "Por definir"}
                  </strong>
                </div>
              </div>

              <div className="pdf-info-item">
                <span className="pdf-info-icon">
                  📍
                </span>

                <div>
                  <label>
                    CIUDAD DEL EVENTO
                  </label>

                  <strong>
                    {ciudad || "Por definir"}{" "}
                    <small>
                      {transporteNota}
                    </small>
                  </strong>
                </div>
              </div>

              <div className="pdf-info-item">
                <span className="pdf-info-icon">
                  🎂
                </span>

                <div>
                  <label>
                    TIPO DE EVENTO
                  </label>

                  <strong>
                    {tipoEvento || "Por definir"}
                  </strong>
                </div>
              </div>

            </div>
          </section>

          {/* =====================================
              MOBILIARIO
          ====================================== */}

          <section className="pdf-card pdf-card-mobiliario">

            <div className="pdf-mob-left">

              <div className="pdf-mob-title-row">
                <span className="pdf-mob-icon">
                  🪑
                </span>

                <h3>
                  INFORMACIÓN DE MOBILIARIO
                </h3>
              </div>

              <p>
                Todos los servicios incluyen
                la Barra{" "}
                <strong>
                  Black Onyx sin costo adicional
                </strong>.
              </p>

              <p className="pdf-mob-subtext">
                Si deseas personalizar tu
                evento, puedes seleccionar
                cualquiera de nuestro
                mobiliario premium:
              </p>

            </div>

            <div className="pdf-mob-right">

              <table className="pdf-table-mob">

                <thead>
                  <tr>
                    <th>MOBILIARIO</th>
                    <th>COSTO ADICIONAL</th>
                  </tr>
                </thead>

                <tbody>

                  <tr
                    className={
                      mobiliarioSeleccionado ===
                      "Black Onyx"
                        ? "selected-row"
                        : ""
                    }
                  >
                    <td>Black Onyx</td>
                    <td className="text-green">
                      Incluida
                    </td>
                  </tr>

                  <tr
                    className={
                      mobiliarioSeleccionado ===
                      "Carrito Nomad"
                        ? "selected-row"
                        : ""
                    }
                  >
                    <td>Carrito Nomad</td>
                    <td className="text-gold">
                      +$500
                    </td>
                  </tr>

                  <tr
                    className={
                      mobiliarioSeleccionado ===
                      "Shadow Wood"
                        ? "selected-row"
                        : ""
                    }
                  >
                    <td>Shadow Wood</td>
                    <td className="text-gold">
                      +$800
                    </td>
                  </tr>

                  <tr
                    className={
                      mobiliarioSeleccionado ===
                      "Oasis"
                        ? "selected-row"
                        : ""
                    }
                  >
                    <td>Oasis</td>
                    <td className="text-gold">
                      +$1,500
                    </td>
                  </tr>

                  <tr
                    className={
                      mobiliarioSeleccionado ===
                      "White Moment"
                        ? "selected-row"
                        : ""
                    }
                  >
                    <td>White Moment</td>
                    <td className="text-gold">
                      +$2,500
                    </td>
                  </tr>

                </tbody>

              </table>

            </div>

          </section>

          {/* =====================================
              EXPERIENCIA
          ====================================== */}

          <section className="pdf-card pdf-card-experiencia">

            <h3 className="pdf-card-title">
              🍸 EXPERIENCIA SELECCIONADA
            </h3>

            <div className="pdf-exp-grid">

              <div className="pdf-exp-box">

                <label>♦ CALIDAD</label>

                <div className="pdf-pills-row">

                  {[
                    "BÁSICA",
                    "MEDIUM",
                    "PREMIUM",
                    "DIAMANTE",
                  ].map((p) => (

                    <span
                      key={p}
                      className={`pdf-pill ${
                        paqueteActual ===
                        p
                          ? "active"
                          : ""
                      }`}
                    >
                      {p}
                    </span>

                  ))}

                </div>

              </div>

              <div className="pdf-exp-box">

                <label>⏱️ MODALIDAD</label>

                <div className="pdf-badge-dark">
                  {textoModalidad}
                </div>

              </div>

              <div className="pdf-exp-box">

                <label>📋 INCLUYE</label>

                <ul className="pdf-check-list">
                  <li>✓ Bartenders</li>
                  <li>✓ Cristalería</li>
                  <li>✓ Insumos</li>
                  <li>✓ Hielo</li>
                  <li>✓ Garnituras</li>
                  <li>✓ Mezcladores</li>
                  <li>✓ Alcohol Premium</li>
                </ul>

              </div>

            </div>

          </section>

          {/* =====================================
              COMPARATIVA
          ====================================== */}

          <section className="pdf-card pdf-card-comparativa">

            <div className="pdf-comp-header">
              <span className="pdf-comp-icon">
                ⚖️
              </span>

              <h3>
                COMPARATIVA DE PAQUETES
              </h3>
            </div>

            {(() => {

              const filasBase = [
                {
                  id: "bienvenida",
                  label: "Bienvenida",
                  sublabel:
                    "(50 piezas mínimo)",
                },

                {
                  id: "4hrs",
                  label:
                    "4 horas ilimitadas",
                  sublabel:
                    "(+20% incluye copeo de cuba)",
                  horas: 4,
                },

                {
                  id: "6hrs",
                  label:
                    "6 horas ilimitadas",
                  sublabel:
                    "(+15% incluye copeo de cuba)",
                  horas: 6,
                },
              ];

              const esHoraPersonalizada =
                !esBienvenida &&
                horasElegidas !== 4 &&
                horasElegidas !== 6;

              const filasTabla = [
                ...filasBase,
              ];

              if (esHoraPersonalizada) {

                filasTabla.push({
                  id: "personalizada",

                  label: `${horasElegidas} horas ilimitadas`,

                  sublabel:
                    "(Duración personalizada)",

                  horas: horasElegidas,
                });

              }

              return (

                <table className="pdf-table-comparativa">

                  <thead>

                    <tr>

                      <th
                        rowSpan="2"
                        className="th-first"
                      >
                        PAQUETE
                      </th>

                      {listaPaquetes.map(
                        (pkg) => {

                          const isSelectedPkg =
                            paqueteActual ===
                            pkg.key;

                          return (

                            <th
                              key={pkg.key}
                              colSpan="2"
                              className={`th-pkg ${
                                isSelectedPkg
                                  ? "th-selected"
                                  : ""
                              }`}
                            >

                              {isSelectedPkg && (
                                <div className="badge-selected">
                                  ✓ SELECCIONADO
                                </div>
                              )}

                              {pkg.icon
                                ? `${pkg.icon} `
                                : ""}

                              {pkg.nombre}

                            </th>
                          );
                        }
                      )}

                    </tr>

                    <tr className="tr-subheaders">

                      {listaPaquetes.map(
                        (pkg) => (

                          <React.Fragment
                            key={pkg.key}
                          >
                            <th>
                              PRECIO P/P
                            </th>

                            <th>
                              TOTAL
                            </th>
                          </React.Fragment>

                        )
                      )}

                    </tr>

                  </thead>

                  <tbody>

                    {filasTabla.map(
                      (fila) => {

                        const esFilaSeleccionada =
                          (fila.id ===
                            "bienvenida" &&
                            esBienvenida) ||
                          (!esBienvenida &&
                            fila.horas ===
                              horasElegidas);

                        return (

                          <tr
                            key={fila.id}
                            className={
                              esFilaSeleccionada
                                ? "row-active-highlight"
                                : ""
                            }
                          >

                            <td className="td-label">

                              <strong>
                                {fila.label}
                              </strong>

                              <small>
                                {fila.sublabel}
                              </small>

                            </td>

                            {listaPaquetes.map(
                              (pkg) => {

                                let precioPP = 0;

                                if (
                                  fila.id ===
                                  "bienvenida"
                                ) {

                                  precioPP =
                                    tarifario[
                                      pkg.key
                                    ].bienvenida;

                                } else if (
                                  fila.id ===
                                  "4hrs"
                                ) {

                                  precioPP =
                                    tarifario[
                                      pkg.key
                                    ].hrs4;

                                } else if (
                                  fila.id ===
                                  "6hrs"
                                ) {

                                  precioPP =
                                    tarifario[
                                      pkg.key
                                    ].hrs6;

                                } else {

                                  const tarifa6 =
                                    tarifario[
                                      pkg.key
                                    ].hrs6;

                                  const costoHoraExtra =
                                    tarifa6 *
                                    0.15;

                                  const dif =
                                    fila.horas -
                                    6;

                                  precioPP =
                                    tarifa6 +
                                    costoHoraExtra *
                                      dif;
                                }

                                const totalCalculado =
                                  precioPP *
                                  invitados;

                                const isSelectedColumn =
                                  paqueteActual ===
                                  pkg.key;

                                return (

                                  <React.Fragment
                                    key={pkg.key}
                                  >

                                    <td
                                      className={`${
                                        isSelectedColumn
                                          ? "td-selected"
                                          : ""
                                      } ${
                                        esFilaSeleccionada
                                          ? "cell-active"
                                          : ""
                                      }`}
                                    >
                                      $
                                      {precioPP.toFixed(
                                        2
                                      )}
                                    </td>

                                    <td
                                      className={`td-bold ${
                                        isSelectedColumn
                                          ? "td-selected"
                                          : ""
                                      } ${
                                        esFilaSeleccionada
                                          ? "cell-active"
                                          : ""
                                      }`}
                                    >
                                      $
                                      {totalCalculado.toLocaleString(
                                        "es-MX",
                                        {
                                          minimumFractionDigits: 2,
                                          maximumFractionDigits: 2,
                                        }
                                      )}
                                    </td>

                                  </React.Fragment>

                                );
                              }
                            )}

                          </tr>

                        );
                      }
                    )}

                  </tbody>

                </table>

              );

            })()}

            <p className="pdf-disclaimer">
              * Todos los precios son sin IVA.
            </p>

          </section>

          {/* =====================================
              MARCAS
          ====================================== */}

          <section className="pdf-card pdf-card-marcas">

            <h3 className="pdf-card-title">
              ⭐ MARCAS DE ALCOHOL INCLUIDAS
            </h3>

            <div className="pdf-marcas-grid">

              <div className="pdf-marca-col">

                <div className="pdf-marca-header dark-gray">
                  BÁSICA Y MEDIUM
                </div>

                <ul>
                  <li>• Tequila Orendain</li>
                  <li>• Ron Antillano</li>
                  <li>
                    • Whisky William Lawson
                  </li>
                  <li>• Ginebra Oso</li>
                </ul>

              </div>

              <div className="pdf-marca-col highlight-col">

                <div className="pdf-marca-header brown">
                  PREMIUM
                </div>

                <ul>
                  <li>
                    • Tequila Centenario Plata
                  </li>
                  <li>• Ron Bacardi Blanco</li>
                  <li>
                    • Whisky Etiqueta Roja
                  </li>
                  <li>• Ginebra Larios</li>
                  <li>• Mezcal 400 Conejo</li>
                </ul>

              </div>

              <div className="pdf-marca-col">

                <div className="pdf-marca-header dark-gray">
                  💎 DIAMANTE
                </div>

                <div className="pdf-diamante-subcols">

                  <div>

                    <span className="sub-title">
                      🍸 COCTELERÍA
                    </span>

                    <ul>
                      <li>
                        • Tequila Don Julio 70
                      </li>
                      <li>• Ron Zacapa 23</li>
                      <li>• Whisky Blue Label</li>
                      <li>
                        • Ginebra Hendrick's
                      </li>
                      <li>
                        • Mezcal Clase Azul
                      </li>
                    </ul>

                  </div>

                  <div>

                    <span className="sub-title">
                      🥃 COPEO DE CUBA
                    </span>

                    <ul>
                      <li>• Maestro Dobel</li>
                      <li>• Botran</li>
                      <li>• Black Label</li>
                      <li>• Bombay</li>
                      <li>• Montelobos</li>
                    </ul>

                  </div>

                </div>

              </div>

            </div>

            <div className="pdf-info-banner">
              <span>
                ℹ️ Puedes personalizar tu
                cotización con marcas preferidas.
              </span>
            </div>

          </section>

          {/* =====================================
              FOOTER
          ====================================== */}

          <footer className="pdf-footer-banner">

            <h2>
              BARFEST MIXOLOGY
            </h2>

            <p>
              MIXOLOGÍA · EXPERIENCIA · MEMORABLE
            </p>

          </footer>

        </div>
      </div>
    );
  }
);

export default PresupuestoPDF;