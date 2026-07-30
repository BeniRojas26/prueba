import React from 'react';
import './DashboardInfoCard.css';

export default function DashboardInfoCard({ icon, title, value }) {
  return (
    <div className="dashboard-info-card">
      <div className="info-card-icon-wrapper">
        {icon}
      </div>
      <div className="info-card-content">
        <span className="info-card-title">{title}</span>
        <span className="info-card-value">{value}</span>
      </div>
    </div>
  );
}
