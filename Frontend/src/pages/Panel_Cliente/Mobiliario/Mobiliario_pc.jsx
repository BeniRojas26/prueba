import { useState, useEffect } from "react";
import {
  Save,
  Clock,
  CheckCircle2,
  XCircle,
  PhoneCall,
  History,
} from "lucide-react";

import { useClientEvent } from "../hooks/useClientEvent";
import api from "../../../api/axios";

import InfoBanner from "./components/InfoBanner";
import Carousel from "./components/Carousel";
import ConfirmationModal from "./components/ConfirmationModal";
import HistoryModal from "./components/HistoryModal";
import InfoCard from "./components/InfoCard";

import "./Mobiliario_pc.css";

export default function Mobiliario() {
  // =====================================================
  // EVENTO ACTUAL
  // =====================================================

  const {
    data: eventData,
    loading: eventLoading,
    error: eventError,
    reload: reloadEvent,
  } = useClientEvent();

  const eventoActual =
    eventData?.eventoSeleccionado || null;

  // =====================================================
  // CATÁLOGO DE MOBILIARIO
  // =====================================================

  const [furniture, setFurniture] = useState([]);
  const [loadingFurniture, setLoadingFurniture] =
    useState(true);
  const [fetchError, setFetchError] = useState("");

  // =====================================================
  // SELECCIÓN
  // =====================================================

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedId, setSelectedId] = useState(null);

  // =====================================================
  // MODALES
  // =====================================================

  const [isModalOpen, setIsModalOpen] =
    useState(false);

  const [isHistoryOpen, setIsHistoryOpen] =
    useState(false);

  // =====================================================
  // SOLICITUD
  // =====================================================

  const [activeRequest, setActiveRequest] =
    useState(null);

  const [requestHistory, setRequestHistory] =
    useState([]);

  const [selectionLocked, setSelectionLocked] =
    useState(false);

  const [statusMessage, setStatusMessage] =
    useState("");

  // =====================================================
  // ESTADOS DE SOLICITUD
  // =====================================================

  const statusDetails = {
    pendiente: {
      label: "Pendiente de revisión",
      color: "#F39C12",
      bgColor: "#FFF9E6",
      borderColor: "#FBE5C0",
      icon: Clock,
      description:
        "Tu asesor está revisando la disponibilidad y factibilidad técnica de este cambio de mobiliario.",
    },

    confirmada: {
      label: "Confirmada",
      color: "#2ECC71",
      bgColor: "#E8F8F0",
      borderColor: "#D1F2DE",
      icon: CheckCircle2,
      description:
        "¡El mobiliario ha sido reservado con éxito y se ha añadido a la planeación de tu evento!",
    },

    no_disponible: {
      label: "No disponible",
      color: "#E74C3C",
      bgColor: "#FDEDEC",
      borderColor: "#FADBD8",
      icon: XCircle,
      description:
        "Este mobiliario no cuenta con stock disponible para la fecha del evento. Contacta a tu asesor para ver opciones.",
    },

    contacto: {
      label: "Requiere contacto",
      color: "#E67E22",
      bgColor: "#FDF2E9",
      borderColor: "#F5CBA7",
      icon: PhoneCall,
      description:
        "Tu asesor necesita confirmar algunos detalles logísticos y de accesos antes de confirmar este cambio.",
    },
  };

  // =====================================================
  // CARGAR CATÁLOGO DE MOBILIARIO
  // =====================================================

  useEffect(() => {
    const loadFurniture = async () => {
      try {
        setLoadingFurniture(true);
        setFetchError("");

        const response = await api.get(
          "/api/landing/mobiliario"
        );

        const normalized = (
          Array.isArray(response.data)
            ? response.data
            : []
        ).map((item) => ({
          ...item,

          id_mobiliario:
            item.id_mobiliario ?? item.id,

          precioExtra:
            item.precioExtra ??
            item.costo ??
            item.precio ??
            0,
        }));

        setFurniture(normalized);

        console.log(
          "Mobiliario cargado:",
          normalized
        );
      } catch (error) {
        console.error(
          "Error cargando mobiliario:",
          error
        );

        setFetchError(
          "No se pudo cargar el mobiliario."
        );

        setFurniture([]);
      } finally {
        setLoadingFurniture(false);
      }
    };

    loadFurniture();
  }, []);

  // =====================================================
  // CARGAR HISTORIAL DE SOLICITUDES
  // =====================================================

  useEffect(() => {
    const loadRequestHistory = async (
      eventId
    ) => {
      try {
        const response = await api.get(
          `/solicitudes-cambio/evento/${eventId}`
        );

        const solicitudes = Array.isArray(
          response.data
        )
          ? response.data.filter(
              (item) =>
                String(
                  item.tipo_cambio || ""
                )
                  .trim()
                  .toLowerCase() ===
                "mobiliario"
            )
          : [];

        // -------------------------------------------------
        // NORMALIZAR DATOS
        // -------------------------------------------------

        const normalized = solicitudes.map(
          (item) => ({
            ...item,

            datos_nuevos:
              typeof item.datos_nuevos ===
              "string"
                ? item.datos_nuevos
                : JSON.stringify(
                    item.datos_nuevos || {}
                  ),

            datos_anteriores:
              typeof item.datos_anteriores ===
              "string"
                ? item.datos_anteriores
                : JSON.stringify(
                    item.datos_anteriores || {}
                  ),
          })
        );

        setRequestHistory(normalized);

        // -------------------------------------------------
        // BUSCAR SOLICITUD MÁS RECIENTE
        // -------------------------------------------------

        if (normalized.length > 0) {
          const latest = [
            ...normalized,
          ].sort(
            (a, b) =>
              new Date(
                b.fecha_solicitud
              ) -
              new Date(
                a.fecha_solicitud
              )
          )[0];

          setActiveRequest(latest);

          // -------------------------------------------------
          // ESTADO
          // -------------------------------------------------

          const estado = String(
            latest.estado || "pendiente"
          )
            .trim()
            .toLowerCase();

          // Si existe una solicitud pendiente,
          // confirmada, no disponible o requiere contacto,
          // bloqueamos la selección.

          if (
            [
              "pendiente",
              "confirmada",
              "no_disponible",
              "contacto",
            ].includes(estado)
          ) {
            setSelectionLocked(true);
          } else {
            setSelectionLocked(false);
          }

          // -------------------------------------------------
          // RECUPERAR MOBILIARIO SOLICITADO
          // -------------------------------------------------

          try {
            const datosNuevos =
              latest.datos_nuevos
                ? typeof latest.datos_nuevos ===
                  "string"
                  ? JSON.parse(
                      latest.datos_nuevos
                    )
                  : latest.datos_nuevos
                : null;

            if (
              datosNuevos?.id_mobiliario
            ) {
              setSelectedId(
                Number(
                  datosNuevos.id_mobiliario
                )
              );
            }
          } catch (error) {
            console.error(
              "Error procesando datos_nuevos:",
              error
            );
          }
        } else {
          setActiveRequest(null);
          setSelectionLocked(false);
        }
      } catch (error) {
        console.error(
          "Error cargando historial de solicitudes:",
          error
        );
      }
    };

    if (eventoActual?.id_evento) {
      loadRequestHistory(
        eventoActual.id_evento
      );
    }
  }, [eventoActual]);

  // =====================================================
  // SINCRONIZAR ÍNDICE CON MOBILIARIO SELECCIONADO
  // =====================================================

  useEffect(() => {
    if (
      selectedId === null ||
      furniture.length === 0
    ) {
      return;
    }

    const index = furniture.findIndex(
      (item) =>
        Number(item.id_mobiliario) ===
        Number(selectedId)
    );

    if (index >= 0) {
      setActiveIndex(index);
    }
  }, [furniture, selectedId]);

  // =====================================================
  // SELECCIONAR TARJETA
  // =====================================================

  const handleCardClick = (index) => {
    if (selectionLocked) {
      return;
    }

    setActiveIndex(index);

    const item = furniture[index];

    setSelectedId(
      item?.id_mobiliario ?? null
    );

    setStatusMessage("");
  };

  // =====================================================
  // SELECCIONAR DOT
  // =====================================================

  const handleDotClick = (index) => {
    if (selectionLocked) {
      return;
    }

    setActiveIndex(index);

    const item = furniture[index];

    setSelectedId(
      item?.id_mobiliario ?? null
    );

    setStatusMessage("");
  };

  // =====================================================
  // ABRIR MODAL DE CONFIRMACIÓN
  // =====================================================

  const handleSaveSelection = () => {
    if (!eventoActual?.id_evento) {
      setStatusMessage(
        "No se encontró el evento asociado."
      );

      return;
    }

    if (selectedId === null) {
      setStatusMessage(
        "Selecciona una pieza de mobiliario antes de enviar la solicitud."
      );

      return;
    }

    if (selectionLocked) {
      setStatusMessage(
        "Ya existe una solicitud de cambio de mobiliario."
      );

      return;
    }

    const selectedItem =
      furniture.find(
        (item) =>
          Number(item.id_mobiliario) ===
          Number(selectedId)
      );

    if (!selectedItem) {
      setStatusMessage(
        "No se encontró el mobiliario seleccionado."
      );

      return;
    }

    setIsModalOpen(true);
  };

  // =====================================================
  // CONFIRMAR CAMBIO DE MOBILIARIO
  // =====================================================

  const handleConfirmChange = async (
    item
  ) => {
    if (!eventoActual?.id_evento) {
      throw new Error(
        "No se encontró el evento asociado."
      );
    }

    if (!item?.id_mobiliario) {
      throw new Error(
        "No se encontró el mobiliario seleccionado."
      );
    }

    // ---------------------------------------------------
    // DATOS NUEVOS
    // ---------------------------------------------------

    const datosNuevos = {
      id_mobiliario:
        Number(item.id_mobiliario),

      nombre:
        item.nombre || "",

      imagen:
        item.imagen || "",

      precioExtra:
        Number(
          item.precioExtra ??
            item.costo ??
            item.precio ??
            0
        ),
    };

    // ---------------------------------------------------
    // DATOS ANTERIORES
    // ---------------------------------------------------

    const datosAnteriores =
      activeRequest?.datos_nuevos ||
      JSON.stringify({});

    // ---------------------------------------------------
    // PAYLOAD
    // ---------------------------------------------------

    const payload = {
      id_evento:
        eventoActual.id_evento,

      tipo_cambio: "mobiliario",

      descripcion: `Solicitud de cambio de mobiliario: ${
        item.nombre || "Mobiliario"
      }`,

      datos_anteriores:
        typeof datosAnteriores ===
        "string"
          ? datosAnteriores
          : JSON.stringify(
              datosAnteriores
            ),

      datos_nuevos:
        JSON.stringify(
          datosNuevos
        ),
    };

    console.log(
      "Enviando solicitud de mobiliario:",
      payload
    );

    // ---------------------------------------------------
    // ENVIAR AL BACKEND
    // ---------------------------------------------------

    const response = await api.post(
      "/solicitudes-cambio",
      payload
    );

    console.log(
      "Respuesta solicitud:",
      response.data
    );

    // ---------------------------------------------------
    // CREAR SOLICITUD LOCAL
    // ---------------------------------------------------

    const nuevaSolicitud = {
      id_solicitud_cambio:
        response.data?.id ||
        response.data?.id_solicitud_cambio ||
        null,

      id_evento:
        eventoActual.id_evento,

      id_cliente:
        eventData?.cliente?.id_cliente ||
        eventData?.cliente?.id ||
        null,

      tipo_cambio:
        "mobiliario",

      descripcion:
        payload.descripcion,

      datos_anteriores:
        payload.datos_anteriores,

      datos_nuevos:
        payload.datos_nuevos,

      estado: "pendiente",

      fecha_solicitud:
        new Date().toISOString(),

      cliente: `${eventData?.cliente?.nombre || ""} ${
        eventData?.cliente?.apellidos || ""
      }`.trim(),
    };

    // ---------------------------------------------------
    // ACTUALIZAR ESTADO
    // ---------------------------------------------------

    setActiveRequest(
      nuevaSolicitud
    );

    setRequestHistory(
      (prev) => [
        nuevaSolicitud,
        ...prev,
      ]
    );

    setSelectedId(
      Number(item.id_mobiliario)
    );

    setSelectionLocked(true);

    setStatusMessage(
      "Tu solicitud se envió correctamente."
    );
  };

  // =====================================================
  // CERRAR MODAL DESPUÉS DE ÉXITO
  // =====================================================

  const handleConfirmSuccess = () => {
    setIsModalOpen(false);
  };

  // =====================================================
  // MOBILIARIO SELECCIONADO
  // =====================================================

  const currentSelectedItem =
    furniture.find(
      (item) =>
        Number(
          item.id_mobiliario
        ) === Number(selectedId)
    ) ||
    furniture[activeIndex] ||
    {};

  // =====================================================
  // ESTADO ACTUAL DE SOLICITUD
  // =====================================================

  const requestStatus =
    String(
      activeRequest?.estado ||
        "pendiente"
    )
      .trim()
      .toLowerCase();

  const requestDetails =
    statusDetails[
      requestStatus
    ] ||
    statusDetails.pendiente;

  const StatusIcon =
    requestDetails.icon;

  // =====================================================
  // NOMBRE DEL MOBILIARIO
  // =====================================================

  const selectedName =
    activeRequest?.datos_nuevos
      ? (() => {
          try {
            const datos =
              typeof activeRequest.datos_nuevos ===
              "string"
                ? JSON.parse(
                    activeRequest.datos_nuevos
                  )
                : activeRequest.datos_nuevos;

            return (
              datos?.nombre ||
              activeRequest.nombre ||
              currentSelectedItem.nombre ||
              ""
            );
          } catch {
            return (
              activeRequest.nombre ||
              currentSelectedItem.nombre ||
              ""
            );
          }
        })()
      : currentSelectedItem.nombre ||
        "";

  // =====================================================
  // IMAGEN DEL MOBILIARIO
  // =====================================================

  const selectedImage =
    activeRequest?.datos_nuevos
      ? (() => {
          try {
            const datos =
              typeof activeRequest.datos_nuevos ===
              "string"
                ? JSON.parse(
                    activeRequest.datos_nuevos
                  )
                : activeRequest.datos_nuevos;

            return (
              datos?.imagen ||
              currentSelectedItem.imagen ||
              ""
            );
          } catch {
            return (
              currentSelectedItem.imagen ||
              ""
            );
          }
        })()
      : currentSelectedItem.imagen ||
        "";

  // =====================================================
  // LOADING DEL EVENTO
  // =====================================================

  if (eventLoading) {
    return (
      <div
        className="cocteles-container"
        style={{
          textAlign: "center",
          padding: "60px",
        }}
      >
        Cargando información del evento...
      </div>
    );
  }

  // =====================================================
  // ERROR DEL EVENTO
  // =====================================================

  if (eventError) {
    return (
      <div
        className="cocteles-container"
        style={{
          textAlign: "center",
          padding: "60px",
        }}
      >
        <p>
          No se pudo cargar la información
          del evento.
        </p>

        {reloadEvent && (
          <button
            onClick={reloadEvent}
            className="btn-save-3d"
          >
            Reintentar
          </button>
        )}
      </div>
    );
  }

  // =====================================================
  // SIN EVENTO
  // =====================================================

  if (!eventoActual) {
    return (
      <div
        className="cocteles-container"
        style={{
          textAlign: "center",
          padding: "60px",
        }}
      >
        No se encontró el evento asociado
        al cliente.
      </div>
    );
  }

  // =====================================================
  // LOADING MOBILIARIO
  // =====================================================

  if (loadingFurniture) {
    return (
      <div
        className="cocteles-container"
        style={{
          textAlign: "center",
          padding: "60px",
        }}
      >
        Cargando catálogo de mobiliario...
      </div>
    );
  }

  // =====================================================
  // ERROR MOBILIARIO
  // =====================================================

  if (fetchError) {
    return (
      <div
        className="cocteles-container"
        style={{
          textAlign: "center",
          padding: "60px",
        }}
      >
        {fetchError}
      </div>
    );
  }

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="mobiliario-container">
      {/* ===============================================
          ENCABEZADO
      ================================================ */}

      <div className="mobiliario-header">
        <h1>
          Mobiliario
        </h1>

        <p>
          GESTIÓN DE ESTILO Y PIEZAS
          PARA TU EVENTO
        </p>
      </div>

      {/* ===============================================
          INFORMACIÓN
      ================================================ */}

      <InfoBanner
        message={
          "Explora nuestro catálogo de mobiliario exclusivo. Puedes revisar las diferentes opciones disponibles para tu evento antes de guardar tu selección final."
        }
      />

      {/* ===============================================
          CATÁLOGO
      ================================================ */}

      <div className="catalogo-section">
        <h2 className="catalogo-title">
          Catálogo
        </h2>

        <Carousel
          items={furniture}
          activeIndex={
            activeIndex
          }
          selectedId={
            selectedId
          }
          onCardClick={
            handleCardClick
          }
          onDotClick={
            handleDotClick
          }
        />

        {/* =============================================
            ACCIONES
        ============================================== */}

        <div className="catalogo-actions">
          <button
            className="btn-save-3d"
            onClick={
              handleSaveSelection
            }
            disabled={
              selectedId === null ||
              selectionLocked
            }
            style={{
              cursor:
                selectedId ===
                  null ||
                selectionLocked
                  ? "not-allowed"
                  : "pointer",

              opacity:
                selectedId ===
                  null ||
                selectionLocked
                  ? 0.6
                  : 1,
            }}
          >
            <Save size={16} />

            <span>
              {selectionLocked
                ? "Cambio solicitado"
                : "Seleccionar cambio"}
            </span>
          </button>
        </div>

        {/* =============================================
            MENSAJE
        ============================================== */}

        {statusMessage && (
          <div className="catalogo-status-message">
            {statusMessage}
          </div>
        )}

        {/* =============================================
            BLOQUEO
        ============================================== */}

        {selectionLocked && (
          <div className="catalogo-lock-message">
            Ya enviaste una solicitud de
            cambio de mobiliario. No puedes
            cambiarla nuevamente desde este
            panel.
          </div>
        )}
      </div>

      {/* ===============================================
          ESTADO DE SOLICITUD
      ================================================ */}

      <section className="request-status-section">
        <h3 className="status-section-title">
          Estado de tu Solicitud
        </h3>

        <div className="request-status-card">
          {/* ===========================================
              IMAGEN
          ============================================ */}

          <div className="status-card-image-wrapper">
            {selectedImage ? (
              <img
                src={selectedImage}
                alt={
                  selectedName ||
                  "Mobiliario seleccionado"
                }
                className="status-card-thumb"
              />
            ) : (
              <div className="status-card-thumb status-card-thumb-empty">
                Sin imagen
              </div>
            )}
          </div>

          {/* ===========================================
              INFORMACIÓN
          ============================================ */}

          <div className="status-card-info">
            <div className="status-card-header">
              <h4 className="status-furniture-name">
                {selectedName ||
                  "Selecciona una pieza de mobiliario"}
              </h4>

              <div
                className="status-badge-container"
                style={{
                  backgroundColor:
                    requestDetails.bgColor,

                  color:
                    requestDetails.color,

                  border: `1px solid ${requestDetails.borderColor}`,
                }}
              >
                <StatusIcon size={12} />

                <span>
                  {
                    requestDetails.label
                  }
                </span>
              </div>
            </div>

            {/* =========================================
                METADATOS
            ========================================== */}

            <div className="status-card-meta">
              <div className="meta-field">
                <span className="meta-field-label">
                  Fecha de solicitud
                </span>

                <span className="meta-field-value">
                  {activeRequest?.fecha_solicitud
                    ? new Date(
                        activeRequest.fecha_solicitud
                      ).toLocaleDateString(
                        "es-MX"
                      )
                    : "Por definir"}
                </span>
              </div>

              <div className="meta-field">
                <span className="meta-field-label">
                  Asesor asignado
                </span>

                <span className="meta-field-value">
                  {activeRequest?.advisor ||
                    activeRequest?.asesor ||
                    "Alejandro Ruiz"}
                </span>
              </div>
            </div>

            {/* =========================================
                MENSAJE DE ESTADO
            ========================================== */}

            <p
              className="status-card-message"
              style={{
                backgroundColor:
                  `${requestDetails.bgColor}30`,

                color:
                  requestDetails.color,

                borderColor:
                  requestDetails.borderColor,
              }}
            >
              {
                requestDetails.description
              }
            </p>
          </div>

          {/* ===========================================
              HISTORIAL
          ============================================ */}

          <button
            type="button"
            className="btn-history-trigger"
            onClick={() =>
              setIsHistoryOpen(true)
            }
          >
            <History size={15} />

            <span>
              Ver historial
            </span>
          </button>
        </div>
      </section>

      {/* ===============================================
          INFORMACIÓN ADICIONAL
      ================================================ */}

      <InfoCard />

      {/* ===============================================
          MODAL DE CONFIRMACIÓN
      ================================================ */}

      <ConfirmationModal
        item={
          currentSelectedItem
        }
        isOpen={
          isModalOpen
        }
        onClose={() =>
          setIsModalOpen(
            false
          )
        }
        onConfirm={
          handleConfirmChange
        }
        onConfirmSuccess={
          handleConfirmSuccess
        }
      />

      {/* ===============================================
          MODAL DE HISTORIAL
      ================================================ */}

      <HistoryModal
        isOpen={
          isHistoryOpen
        }
        onClose={() =>
          setIsHistoryOpen(
            false
          )
        }
        historyData={
          requestHistory
        }
      />
    </div>
  );
}