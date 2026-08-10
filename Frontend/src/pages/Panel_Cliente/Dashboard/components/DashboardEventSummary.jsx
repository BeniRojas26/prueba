import { EVENT_STATUS } from '../../../../constants/eventStatus';
import { EVENT_SUMMARY_ITEMS } from './eventSummaryConfig';
import DashboardEventSummaryItem from './DashboardEventSummaryItem';
import './DashboardEventSummary.css';

export default function DashboardEventSummary({ eventSummaryState }) {
  // TODO:
  //
  // Obtener el progreso del cliente desde:
  //
  // GET /cliente/resumen
  //
  // El backend devolverá:
  //
  // {
  //    detallesEvento: "...",
  //    contactoPrincipal: "...",
  //    mobiliario: "...",
  //    cocteles: "...",
  //    logistica: "...",
  //    pagos: "...",
  //    encuesta: "..."
  // }
  //
  // El componente deberá actualizar automáticamente los estados sin modificar el JSX.

  // Forzar que los módulos no implementados aparezcan en "Pendiente",
  // mientras que Logística se lee de forma dinámica desde el backend.
  const summaryState = {
    detallesEvento: EVENT_STATUS.PENDING,     // Aún no existe
    contactoPrincipal: EVENT_STATUS.PENDING,  // Aún no existe
    mobiliario: EVENT_STATUS.PENDING,         // Aún no existe
    cocteles: EVENT_STATUS.PENDING,           // Aún no existe
    logistica: eventSummaryState?.logistica || EVENT_STATUS.PENDING, // Único dinámico en esta fase
    pagos: EVENT_STATUS.PENDING,              // Aún no existe
    encuesta: EVENT_STATUS.PENDING            // Aún no existe
  };

  return (
    <div className="dashboard-card dashboard-event-summary-card">
      <div className="dashboard-event-summary-header">
        <h3 className="dashboard-event-summary-title">Resumen de tu evento</h3>
        <p className="dashboard-event-summary-subtitle">Completa cada sección para estar listo</p>
      </div>

      <div className="dashboard-event-summary-list">
        {EVENT_SUMMARY_ITEMS.map((item) => (
          <DashboardEventSummaryItem 
            key={item.id}
            icon={item.icon}
            title={item.title}
            subtitle={item.subtitle}
            status={summaryState[item.key]}
          />
        ))}
      </div>
    </div>
  );
}

