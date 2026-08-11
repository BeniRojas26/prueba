import { useState, useEffect } from 'react';
import { Save, Clock, CheckCircle2, XCircle, PhoneCall, History } from 'lucide-react';
import { useClientEvent } from '../hooks/useClientEvent';
import api from '../../../api/axios';
import InfoBanner from './components/InfoBanner';
import Carousel from './components/Carousel';
import ConfirmationModal from './components/ConfirmationModal';
import HistoryModal from './components/HistoryModal';
import InfoCard from './components/InfoCard';
import './Mobiliario_pc.css';

export default function Mobiliario() {
  const { data: eventData, loading: eventLoading, error: eventError, reload: reloadEvent } = useClientEvent();
  const eventoActual = eventData?.eventoSeleccionado || null;

  const [furniture, setFurniture] = useState([]);
  const [loadingFurniture, setLoadingFurniture] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [activeRequest, setActiveRequest] = useState(null);
  const [requestHistory, setRequestHistory] = useState([]);
  const [selectionLocked, setSelectionLocked] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const statusDetails = {
    pendiente: {
      label: "Pendiente de revisión",
      color: "#F39C12",
      bgColor: "#FFF9E6",
      borderColor: "#FBE5C0",
      icon: Clock,
      description: "Tu asesor está revisando la disponibilidad y factibilidad técnica de este cambio de mobiliario."
    },
    confirmada: {
      label: "Confirmada",
      color: "#2ECC71",
      bgColor: "#E8F8F0",
      borderColor: "#D1F2DE",
      icon: CheckCircle2,
      description: "¡El mobiliario ha sido reservado con éxito y se ha añadido a la planeación de tu evento!"
    },
    no_disponible: {
      label: "No disponible",
      color: "#E74C3C",
      bgColor: "#FDEDEC",
      borderColor: "#FADBD8",
      icon: XCircle,
      description: "Este mobiliario no cuenta con stock disponible para la fecha del evento. Contacta a tu asesor para ver opciones."
    },
    contacto: {
      label: "Requiere contacto",
      color: "#E67E22",
      bgColor: "#FDF2E9",
      borderColor: "#F5CBA7",
      icon: PhoneCall,
      description: "Tu asesor necesita confirmar algunos detalles logísticos y de accesos antes de confirmar este cambio."
    }
  };

  useEffect(() => {
    const loadFurniture = async () => {
      try {
        setLoadingFurniture(true);
        setFetchError("");
        const response = await api.get('/api/landing/mobiliario');
        const normalized = (response.data || []).map((item) => ({
          ...item,
          id_mobiliario: item.id_mobiliario ?? item.id,
          precioExtra: item.precioExtra ?? item.costo ?? 0
        }));
        setFurniture(normalized);
      } catch (error) {
        console.error('Error cargando mobiliario:', error);
        setFetchError('No se pudo cargar el mobiliario.');
        setFurniture([]);
      } finally {
        setLoadingFurniture(false);
      }
    };

    loadFurniture();
  }, []);

  useEffect(() => {
    const loadRequestHistory = async (eventId) => {
      try {
        const response = await api.get(`/solicitudes-cambio/evento/${eventId}`);
        const solicitudes = (response.data || []).filter((item) => item.tipo_cambio === 'mobiliario');
        const normalized = solicitudes.map((item) => ({
          ...item,
          datos_nuevos: typeof item.datos_nuevos === 'string' ? item.datos_nuevos : JSON.stringify(item.datos_nuevos)
        }));
        setRequestHistory(normalized);
        if (solicitudes.length > 0) {
          const latest = solicitudes.sort((a, b) => new Date(b.fecha_solicitud) - new Date(a.fecha_solicitud))[0];
          setActiveRequest(latest);
          setSelectionLocked(true);
          try {
            const datosNuevos = latest.datos_nuevos ? JSON.parse(latest.datos_nuevos) : null;
            if (datosNuevos?.id_mobiliario) {
              setSelectedId(datosNuevos.id_mobiliario);
            }
          } catch (error) {
            console.error('Error parsing datos_nuevos:', error);
          }
        }
      } catch (error) {
        console.error('Error cargando historial de solicitudes:', error);
      }
    };

    if (eventoActual?.id_evento) {
      loadRequestHistory(eventoActual.id_evento);
    }
  }, [eventoActual]);

  useEffect(() => {
    if (!selectionLocked && selectedId !== null) {
      const index = furniture.findIndex((item) => item.id_mobiliario === selectedId);
      if (index >= 0) {
        setActiveIndex(index);
      }
    }
  }, [furniture, selectedId, selectionLocked]);

  const handleCardClick = (index) => {
    if (selectionLocked) return;
    setActiveIndex(index);
    const item = furniture[index];
    setSelectedId(item?.id_mobiliario ?? null);
  };

  const handleDotClick = (index) => {
    if (selectionLocked) return;
    setActiveIndex(index);
    const item = furniture[index];
    setSelectedId(item?.id_mobiliario ?? null);
  };

  const handleSaveSelection = () => {
    if (!eventoActual?.id_evento) {
      setStatusMessage('No se encontró el evento asociado.');
      return;
    }
    if (selectedId === null) {
      setStatusMessage('Selecciona una barra antes de enviar la solicitud.');
      return;
    }
    setIsModalOpen(true);
  };

  const handleConfirmChange = async (item) => {
    if (!eventoActual?.id_evento) {
      throw new Error('No se encontró el evento asociado.');
    }

    const datosNuevos = {
      id_mobiliario: item.id_mobiliario,
      nombre: item.nombre,
      imagen: item.imagen,
      precioExtra: item.costo || 0
    };

    const datosAnteriores = activeRequest?.datos_nuevos || JSON.stringify({});

    const payload = {
      id_evento: eventoActual.id_evento,
      tipo_cambio: 'mobiliario',
      descripcion: `Solicitud de cambio de mobiliario: ${item.nombre}`,
      datos_anteriores: typeof datosAnteriores === 'string' ? datosAnteriores : JSON.stringify(datosAnteriores),
      datos_nuevos: JSON.stringify(datosNuevos)
    };

    const response = await api.post('/solicitudes-cambio', payload);
    const nuevaSolicitud = {
      id_solicitud_cambio: response.data.id,
      id_evento: eventoActual.id_evento,
      id_cliente: eventData?.cliente?.id || null,
      tipo_cambio: 'mobiliario',
      descripcion: payload.descripcion,
      datos_anteriores: payload.datos_anteriores,
      datos_nuevos: payload.datos_nuevos,
      estado: 'pendiente',
      fecha_solicitud: new Date().toISOString(),
      cliente: `${eventData?.cliente?.nombre || ''} ${eventData?.cliente?.apellidos || ''}`.trim()
    };

    setActiveRequest(nuevaSolicitud);
    setRequestHistory((prev) => [nuevaSolicitud, ...prev]);
    setSelectionLocked(true);
    setStatusMessage('Tu solicitud se envió correctamente.');
  };

  const handleConfirmSuccess = () => {
    setIsModalOpen(false);
  };

  const currentSelectedItem = furniture.find((m) => m.id_mobiliario === selectedId)
    || furniture[activeIndex]
    || {};

  const requestStatus = activeRequest?.estado || 'pendiente';
  const requestDetails = statusDetails[requestStatus] || statusDetails.pendiente;
  const selectedName = activeRequest?.datos_nuevos ? (() => {
    try {
      const datos = JSON.parse(activeRequest.datos_nuevos);
      return datos?.nombre || activeRequest.nombre;
    } catch (error) {
      return activeRequest.nombre;
    }
  })() : currentSelectedItem.nombre;

  return (
    <div className="mobiliario-container">
      <header className="page-header">
        <div>
          <h1>Mobiliario</h1>
          <p>GESTIÓN DE ESTILO Y PIEZAS PARA TU EVENTO</p>
        </div>
      </header>

      <InfoBanner
        message="Explora nuestro catálogo de mobiliario exclusivo. Puedes revisar las diferentes opciones disponibles para tu evento antes de guardar tu selección final."
      />

      <div className="catalogo-section">
        <h2 className="catalogo-title">Catálogo</h2>

        <Carousel
          items={furniture}
          activeIndex={activeIndex}
          selectedId={selectedId}
          onCardClick={handleCardClick}
          onDotClick={handleDotClick}
        />

        <div className="catalogo-actions">
          <button
            className="btn-save-3d"
            onClick={handleSaveSelection}
            disabled={selectedId === null || selectionLocked}
            style={{
              cursor: selectedId === null || selectionLocked ? 'not-allowed' : 'pointer',
              opacity: selectedId === null || selectionLocked ? 0.6 : 1
            }}
          >
            <Save size={16} />
            <span>{selectionLocked ? 'Cambio solicitado' : 'Seleccionar cambio'}</span>
          </button>
        </div>

        {statusMessage && (
          <div className="catalogo-status-message">{statusMessage}</div>
        )}

        {selectionLocked && (
          <div className="catalogo-lock-message">
            Ya enviaste una solicitud de cambio de mobiliario. No puedes cambiarla nuevamente desde este panel.
          </div>
        )}
      </div>

      <section className="request-status-section">
        <h3 className="status-section-title">Estado de tu Solicitud</h3>
        <div className="request-status-card">
          <div className="status-card-image-wrapper">
            <img
              src={currentSelectedItem.imagen || activeRequest?.imagen}
              alt={selectedName}
              className="status-card-thumb"
            />
          </div>

          <div className="status-card-info">
            <div className="status-card-header">
              <h4 className="status-furniture-name">{selectedName || 'Selecciona una barra'}</h4>

              <div
                className="status-badge-container"
                style={{
                  backgroundColor: requestDetails.bgColor,
                  color: requestDetails.color,
                  border: `1px solid ${requestDetails.borderColor}`
                }}
              >
                <requestDetails.icon size={12} />
                <span>{requestDetails.label}</span>
              </div>
            </div>

            <div className="status-card-meta">
              <div className="meta-field">
                <span className="meta-field-label">Fecha de solicitud</span>
                <span className="meta-field-value">
                  {activeRequest ? new Date(activeRequest.fecha_solicitud).toLocaleDateString('es-ES') : 'Por definir'}
                </span>
              </div>
              <div className="meta-field">
                <span className="meta-field-label">Asesor asignado</span>
                <span className="meta-field-value">{eventoActual?.asesor_nombre || 'Por asignar'}</span>
              </div>
            </div>

            <p
              className="status-card-message"
              style={{
                backgroundColor: requestDetails.bgColor + '30',
                color: requestDetails.color,
                borderColor: requestDetails.borderColor
              }}
            >
              {requestDetails.description}
            </p>
          </div>

          <button className="btn-history-trigger" onClick={() => setIsHistoryOpen(true)}>
            <History size={15} />
            <span>Ver historial</span>
          </button>
        </div>
      </section>

      <InfoCard />

      <ConfirmationModal
        item={currentSelectedItem}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmChange}
        onConfirmSuccess={handleConfirmSuccess}
      />

      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        historyData={requestHistory}
      />
    </div>
  );
}

