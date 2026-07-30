import React from 'react';
import { Check } from 'lucide-react';
import { TIMELINE_STATUS } from '../../../../constants/timelineStatus';

export const getTimelineStatusInfo = (status) => {
  switch (status) {
    case TIMELINE_STATUS.COMPLETED:
      return {
        cssClass: 'completed',
        label: 'Completado',
        icon: <Check size={16} className="dashboard-completed-check-icon" />
      };
    case TIMELINE_STATUS.CURRENT:
      return {
        cssClass: 'current',
        label: 'En curso',
        icon: <div className="dashboard-current-dot"></div>
      };
    case TIMELINE_STATUS.PENDING:
    default:
      return {
        cssClass: 'pending',
        label: 'Pendiente',
        icon: <div className="dashboard-pending-dot"></div>
      };
  }
};
