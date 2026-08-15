import { Calendar, Users, GlassWater, Clock, Loader2, Martini } from 'lucide-react';
import DashboardHeader from './components/DashboardHeader';
import EventSelector from './components/EventSelector';
import DashboardInfoCard from './components/DashboardInfoCard';
import TimelineStep from './components/TimelineStep';
import DashboardPaymentSummary from './components/DashboardPaymentSummary';
import DashboardEventSummary from './components/DashboardEventSummary';
import DashboardEventLocation from './components/DashboardEventLocation';
import Countdown from './components/Countdown';
import { useDashboard } from './hooks/useDashboard';
import { useParams, useOutletContext } from 'react-router-dom';
import { TIMELINE_STATUS } from '../../../constants/timelineStatus';
import { TIMELINE_STEPS } from './components/timelineConfig';
import { PAYMENT_STATUS } from '../../../constants/paymentStatus';
import { EVENT_STATUS } from '../../../constants/eventStatus';
import './Dashboard_pc.css';

export default function DashboardClient() {
  const context = useOutletContext();
  const { id_cliente: clientId } = useParams();
  
  // Hook local utilizado para la vista del Administrador
  const localDashboard = useDashboard(null, context ? null : clientId);

  // Mapear los datos de forma condicional para soportar ambos Layouts sin duplicar llamadas en modo cliente
  const data = context ? context.dashboardData : localDashboard.data;
  const loading = context ? context.dashboardLoading : localDashboard.loading;
  const error = context ? context.dashboardError : localDashboard.error;
  const selectedEventId = context ? context.selectedEventId : localDashboard.selectedEventId;
  const selectEvent = context ? context.setSelectedEventId : localDashboard.selectEvent;
  const refresh = context ? context.reloadDashboard : localDashboard.refresh;

  if (loading) {
    return (
      <div className="dashboard-page-container" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', gap: 16 }}>
        <Loader2 className="spinner" size={40} color="#C19A82" style={{ animation: 'spin 1s linear infinite' }} />
        <span style={{ fontSize: 14, color: '#8c6a48', fontWeight: 500 }}>Cargando tu evento...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page-container" style={{ padding: 32, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <h2 style={{ fontFamily: 'Georgia, serif', color: '#6E5136' }}>Error al cargar tu Dashboard</h2>
        <p style={{ color: '#c2410c', fontSize: 14 }}>{error}</p>
        <button 
          className="dashboard-btn-pago btn-verde" 
          onClick={refresh} 
          style={{ width: 'auto', padding: '10px 24px', cursor: 'pointer' }}
        >
          Reintentar
        </button>
      </div>
    );
  }

  // Estandarizar valores obtenidos de eventoSeleccionado
  const ev = data?.eventoSeleccionado || null;
  const eventDate = ev?.fecha_evento || null;
  const eventDateFormatted = eventDate 
    ? new Date(eventDate).toLocaleDateString("es-ES", { day: 'numeric', month: 'long', year: 'numeric' })
    : "Por definir";

  // Mapeo dinámico de las 4 tarjetas informativas (KPIs) del evento seleccionado
  const infoCards = [
    { id: 1, icon: <Calendar size={18} />, title: "Fecha", value: eventDateFormatted },
    { id: 2, icon: <Users size={18} />, title: "Invitados", value: ev?.numero_personas ? `${ev.numero_personas} personas` : "Por definir" },
    { id: 3, icon: <GlassWater size={18} />, title: "Paquete", value: ev?.paquete || "Por definir" },
    { id: 4, icon: <Clock size={18} />, title: "Servicio", value: ev?.horas_servicio ? `${ev.horas_servicio} hrs` : "Por definir" },
  ];

  // Mapear los estados del Timeline reales del evento seleccionado
  const timelineState = data?.timeline || {
    cotizacion: TIMELINE_STATUS.COMPLETED,
    anticipo: TIMELINE_STATUS.CURRENT,
    planeacion: TIMELINE_STATUS.PENDING,
    logistica: TIMELINE_STATUS.PENDING,
    montaje: TIMELINE_STATUS.PENDING,
    evento: TIMELINE_STATUS.PENDING
  };

  // Mapear el estado del resumen del evento seleccionado
  const eventSummaryState = data?.eventSummaryState || {
    detallesEvento: EVENT_STATUS.COMPLETED,
    contactoPrincipal: EVENT_STATUS.COMPLETED,
    mobiliario: EVENT_STATUS.PENDING,
    cocteles: EVENT_STATUS.PENDING,
    logistica: EVENT_STATUS.PENDING,
    pagos: EVENT_STATUS.PENDING,
    encuesta: EVENT_STATUS.PENDING
  };

  // Mapear resumen financiero para la tarjeta de Pagos del evento seleccionado
  const paymentSummary = data?.pagos ? {
    totalEvento: data.pagos.totalEvento,
    totalPagado: data.pagos.pagado,
    totalRestante: data.pagos.pendiente,
    proximoPago: data.pagos.pagos.liquidacion.pagado ? 0 : data.pagos.pagos.liquidacion.monto,
    fechaProximoPago: eventDate ? new Date(new Date(eventDate).getTime() - 10 * 24 * 60 * 60 * 1000).toLocaleDateString("es-ES", { day: 'numeric', month: 'long', year: 'numeric' }) : "Por definir",
    paymentStatus: data.pagos.pagos.liquidacion.pagado ? PAYMENT_STATUS.PAGADO_COMPLETO : (data.pagos.pagos.anticipo.pagado ? PAYMENT_STATUS.ANTICIPO_PENDIENTE : PAYMENT_STATUS.NO_ANTICIPO)
  } : null;

  return (
    <div className="dashboard-page-container">
      <DashboardHeader nombreCliente={data?.cliente?.nombre} />
      <EventSelector 
        eventos={data?.eventos} 
        selectedEventId={selectedEventId} 
        onSelectEvent={selectEvent} 
      />
      
      {/* Tarjeta de Cuenta Regresiva Automática con key de re-montaje */}
      {eventDate ? (
        <Countdown targetDate={eventDate} key={selectedEventId} />
      ) : (
        <div className="dashboard-countdown-card" style={{ padding: '24px 16px' }}>
          <span className="countdown-card-legend">Tu evento se encuentra en planeación</span>
          <span style={{ fontSize: 13, color: '#8c6a48', marginTop: 8, display: 'block' }}>
            La fecha definitiva será mostrada una vez aprobada por el administrador.
          </span>
        </div>
      )}

      {/* Fila de Tarjetas Informativas Reales */}
      <div className="dashboard-info-cards-grid">
        {infoCards.map((card) => (
          <DashboardInfoCard 
            key={card.id}
            icon={card.icon}
            title={card.title}
            value={card.value}
          />
        ))}
      </div>

      {/* Sección Copeo de Cuba */}
      {(ev?.copeo_cuba === 'agregado' || ev?.copeo_cuba === 'no agregado') && (
        <div className="dashboard-card dashboard-copeo-card" style={{ marginTop: '24px', width: '100%', boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', width: '100%' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: '#FAF6F0',
              color: '#C19A82',
              flexShrink: 0,
              marginTop: '4px'
            }}>
              <Martini size={24} />
            </div>
            <div style={{ flexGrow: 1 }}>
              <h2 style={{
                fontFamily: 'Georgia, serif',
                fontSize: '18px',
                fontWeight: 'bold',
                color: '#222222',
                margin: '0 0 4px 0'
              }}>
                {ev?.copeo_cuba === 'agregado' ? 'Cuentas con copeo de cuba' : 'No cuentas con copeo de cuba'}
              </h2>
              <ul style={{
                margin: '12px 0 0 0',
                paddingLeft: '20px',
                color: '#666666',
                fontSize: '13.5px',
                lineHeight: '1.6',
                fontFamily: 'system-ui, -apple-system, sans-serif'
              }}>
                <li style={{ marginBottom: '8px' }}>
                  incluye trago tradicional a base de RON, Tequila y Whisky con las mismas marcas incluidas en tu paquete
                </li>
                <li>
                  incluye Soft (mezcladores para copeo) (refrescos familia coca cola para las cubas, coca cola, agua mineral, squiert, manzanita)
                </li>
              </ul>
              {ev?.copeo_cuba === 'no agregado' && (
                <p style={{
                  margin: '16px 0 0 0',
                  color: '#C19A82',
                  fontWeight: '600',
                  fontSize: '13.5px',
                  fontFamily: 'system-ui, -apple-system, sans-serif'
                }}>
                  Para poder adquirirlo comunícate con tu asesor
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sección Timeline del Evento */}
      <div className="dashboard-card dashboard-timeline-card">
        <h2>Timeline del Evento</h2>
        
        <div className="dashboard-timeline-wrapper">
          <div className="dashboard-timeline-connector-line"></div>
          
          <div className="dashboard-timeline-steps-list">
            {TIMELINE_STEPS.map((step) => (
              <TimelineStep 
                key={step.id}
                title={step.title}
                status={timelineState[step.key]}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Sección Inferior (Resumen de Pago y Resumen de tu evento) */}
      <div className="dashboard-bottom-section">
        {/* Columna Izquierda: Resumen de Pago */}
        <div className="dashboard-payment-column">
          <DashboardPaymentSummary 
            status={paymentSummary?.paymentStatus || PAYMENT_STATUS.NO_ANTICIPO} 
            paymentSummary={paymentSummary}
          />
        </div>

        {/* Columna Derecha: Resumen de tu evento */}
        <div className="dashboard-event-summary-column">
          <DashboardEventSummary eventSummaryState={eventSummaryState} />
        </div>
      </div>

      {/* Ubicación del Evento */}
      <DashboardEventLocation id_evento={selectedEventId} />
    </div>
  );
}

