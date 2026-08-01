import React from 'react';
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

  const fallbackState = {
    detallesEvento: EVENT_STATUS.COMPLETED,
    contactoPrincipal: EVENT_STATUS.COMPLETED,
    mobiliario: EVENT_STATUS.COMPLETED,
    cocteles: EVENT_STATUS.COMPLETED,
    logistica: EVENT_STATUS.CURRENT,
    pagos: EVENT_STATUS.PENDING,
    encuesta: EVENT_STATUS.PENDING
  };

  const summaryState = eventSummaryState || fallbackState;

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
