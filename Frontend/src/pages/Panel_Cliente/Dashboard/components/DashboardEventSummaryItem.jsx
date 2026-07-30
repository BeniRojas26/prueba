import React from 'react';
import { getEventSummaryStatusConfig } from './eventSummaryHelpers';
import './DashboardEventSummaryItem.css';

export default function DashboardEventSummaryItem({ icon, title, subtitle, status }) {
  const { text, cssClass, indicator } = getEventSummaryStatusConfig(status);

  return (
    <div className={`dashboard-summary-item ${cssClass}`}>
      {/* Icono de la fila */}
      <div className="dashboard-summary-item-icon-wrapper">
        {icon}
      </div>

      {/* Textos: título y subtítulo */}
      <div className="dashboard-summary-item-content">
        <span className="dashboard-summary-item-title">{title}</span>
        <span className="dashboard-summary-item-subtitle">{subtitle}</span>
      </div>

      {/* Estado y círculo indicador */}
      <div className="dashboard-summary-item-status-wrapper">
        <span className="dashboard-summary-item-status-text">{text}</span>
        {indicator}
      </div>
    </div>
  );
}
