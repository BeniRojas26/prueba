import React from 'react';
import { Clock, AlertTriangle, CheckCircle, FileText } from 'lucide-react';

export default function RequestStatusCard({
  status,
  approvedCount = 0,
  totalCount = 0,
  onOpenHistory
}) {
  if (!status || status === 'draft') return null;

  const getStatusConfig = () => {
    switch (status) {
      case 'pending':
        return {
          bg: '#FFFDF9',
          border: '#E2D7C7',
          indicatorColor: '#C19A82',
          icon: <Clock size={20} style={{ color: '#C19A82' }} />,
          title: 'Solicitud enviada',
          subtitle: 'Pendiente de revisión',
          desc: 'Nuestro equipo BarFest está revisando tu selección de cócteles.'
        };
      case 'changes_required':
        return {
          bg: '#FFF5F5',
          border: '#FEB2B2',
          indicatorColor: '#E53E3E',
          icon: <AlertTriangle size={20} style={{ color: '#E53E3E' }} />,
          title: 'Tu selección requiere cambios',
          subtitle: `${approvedCount} de ${totalCount} cócteles aprobados`,
          desc: 'Algunos cócteles necesitan ser reemplazados antes de confirmar tu selección.'
        };
      case 'confirmed':
        return {
          bg: '#FAF8F5',
          border: '#E2D7C7',
          indicatorColor: '#C19A82',
          icon: <CheckCircle size={20} style={{ color: '#C19A82' }} />,
          title: '¡Tus cócteles están confirmados!',
          subtitle: 'Selección confirmada',
          desc: 'El equipo de BarFest aprobó la selección de cócteles para tu evento. Esta selección ya forma parte de la configuración confirmada de tu evento.'
        };
      default:
        return null;
    }
  };

  const config = getStatusConfig();
  if (!config) return null;

  return (
    <div className="status-card-container">
      <style>{`
        .status-card-container {
          background-color: ${config.bg};
          border: 1px solid ${config.border};
          border-radius: 16px;
          padding: 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
          animation: scaleIn 250ms ease-out;
          margin-bottom: 24px;
          text-align: left;
        }
        .status-card-left {
          display: flex;
          align-items: flex-start;
          gap: 14px;
        }
        .status-card-icon-wrapper {
          padding: 8px;
          background-color: #FFFFFF;
          border-radius: 50%;
          border: 1px solid ${config.border};
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
        }
        .status-card-text {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .status-card-title {
          font-family: 'Georgia', serif;
          font-size: 15.5px;
          font-weight: bold;
          color: #222222;
          margin: 0;
        }
        .status-card-subtitle {
          font-family: 'Montserrat', sans-serif;
          font-size: 11px;
          font-weight: 700;
          color: ${config.indicatorColor};
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .status-card-desc {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 12px;
          color: #666666;
          margin: 4px 0 0 0;
          line-height: 1.4;
        }
        .btn-status-history {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          border-radius: 20px;
          border: 1px solid ${config.border};
          background-color: #FFFFFF;
          color: #666666;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 200ms ease;
          white-space: nowrap;
        }
        .btn-status-history:hover {
          background-color: #FAF8F5;
          color: #222222;
          border-color: #C19A82;
        }
        @media (max-width: 600px) {
          .status-card-container {
            flex-direction: column;
            align-items: stretch;
          }
          .btn-status-history {
            align-self: flex-start;
          }
        }
      `}</style>

      <div className="status-card-left">
        <div className="status-card-icon-wrapper">
          {config.icon}
        </div>
        <div className="status-card-text">
          <span className="status-card-subtitle">{config.subtitle}</span>
          <h4 className="status-card-title">{config.title}</h4>
          <p className="status-card-desc">{config.desc}</p>
        </div>
      </div>

      <button className="btn-status-history" onClick={onOpenHistory}>
        <FileText size={14} />
        <span>Ver historial</span>
      </button>
    </div>
  );
}
