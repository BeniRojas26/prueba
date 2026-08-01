import React from 'react';
import { getTimelineStatusInfo } from './timelineHelpers';
import './TimelineStep.css';

export default function TimelineStep({ title, status }) {
  const { cssClass, label, icon } = getTimelineStatusInfo(status);

  return (
    <div className={`dashboard-timeline-step ${cssClass}`}>
      {/* Círculo indicador */}
      <div className="dashboard-timeline-circle">
        {icon}
      </div>

      {/* Textos de la etapa */}
      <div className="dashboard-timeline-step-texts">
        <span className="dashboard-step-title">{title}</span>
        <span className="dashboard-step-status">{label}</span>
      </div>
    </div>
  );
}
