import { getEventSummaryStatusConfig } from './eventSummaryHelpers';
import './DashboardEventSummaryItem.css';

export default function DashboardEventSummaryItem({ icon, title, subtitle, status, onClick }) {
  const { text, cssClass, indicator } = getEventSummaryStatusConfig(status);
  const isClickable = !!onClick;

  return (
    <div 
      className={`dashboard-summary-item ${cssClass} ${isClickable ? 'clickable' : ''}`}
      onClick={onClick}
    >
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

