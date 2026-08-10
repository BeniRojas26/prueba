import { useNavigate } from 'react-router-dom';
import { EVENT_STATUS } from '../../../../constants/eventStatus';
import { EVENT_SUMMARY_ITEMS } from './eventSummaryConfig';
import DashboardEventSummaryItem from './DashboardEventSummaryItem';
import './DashboardEventSummary.css';

export default function DashboardEventSummary({ eventSummaryState }) {
  const navigate = useNavigate();

  // Forzar que los módulos no implementados aparezcan en "Pendiente",
  // mientras que Logística y Encuesta se leen de forma dinámica.
  const summaryState = {
    detallesEvento: EVENT_STATUS.PENDING,     // Aún no existe
    contactoPrincipal: EVENT_STATUS.PENDING,  // Aún no existe
    mobiliario: EVENT_STATUS.PENDING,         // Aún no existe
    cocteles: EVENT_STATUS.PENDING,           // Aún no existe
    logistica: eventSummaryState?.logistica || EVENT_STATUS.PENDING,
    pagos: EVENT_STATUS.PENDING,              // Aún no existe
    encuesta: eventSummaryState?.encuesta || EVENT_STATUS.PENDING
  };

  return (
    <div className="dashboard-card dashboard-event-summary-card">
      <div className="dashboard-event-summary-header">
        <h3 className="dashboard-event-summary-title">Resumen de tu evento</h3>
        <p className="dashboard-event-summary-subtitle">Completa cada sección para estar listo</p>
      </div>

      <div className="dashboard-event-summary-list">
        {EVENT_SUMMARY_ITEMS.map((item) => {
          const itemStatus = summaryState[item.key];
          const isClickable = item.key === "encuesta" && (itemStatus === "current" || itemStatus === "completed");
          return (
            <DashboardEventSummaryItem 
              key={item.id}
              icon={item.icon}
              title={item.title}
              subtitle={item.subtitle}
              status={itemStatus}
              onClick={isClickable ? () => navigate("/cliente/encuesta") : undefined}
            />
          );
        })}
      </div>
    </div>
  );
}

