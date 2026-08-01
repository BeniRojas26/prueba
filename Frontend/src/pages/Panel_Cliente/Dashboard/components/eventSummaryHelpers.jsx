import React from 'react';
import { Check } from 'lucide-react';
import { EVENT_STATUS } from '../../../../constants/eventStatus';

export const getEventSummaryStatusConfig = (status) => {
  switch (status) {
    case EVENT_STATUS.COMPLETED:
      return {
        text: "Completado",
        cssClass: "completed",
        indicator: (
          <div className="dashboard-summary-indicator completed">
            <Check size={10} className="dashboard-summary-check-icon" />
          </div>
        )
      };
    case EVENT_STATUS.CURRENT:
      return {
        text: "En curso",
        cssClass: "current",
        indicator: (
          <div className="dashboard-summary-indicator current">
            <span className="dashboard-summary-dots">•••</span>
          </div>
        )
      };
    case EVENT_STATUS.PENDING:
    default:
      return {
        text: "Pendiente",
        cssClass: "pending",
        indicator: (
          <div className="dashboard-summary-indicator pending">
            <span className="dashboard-summary-dots">•••</span>
          </div>
        )
      };
  }
};
