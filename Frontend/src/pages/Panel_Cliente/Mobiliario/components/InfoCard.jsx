import React from 'react';
import { HelpCircle } from 'lucide-react';
import './InfoCard.css';

export default function InfoCard() {
  return (
    <div className="info-card-container">
      {/* Columna Única: ¿Cómo funciona? */}
      <div className="info-card-col-right">
        <div className="info-column-header">
          <HelpCircle size={18} className="info-column-icon" />
          <h3>¿Cómo funciona?</h3>
        </div>
        
        <div className="how-it-works-content">
          <p>
            Una vez enviada tu solicitud, nuestro equipo revisará la disponibilidad del mobiliario seleccionado.
          </p>
          <p>
            Si existe algún costo adicional o una alternativa disponible, tu asesor se pondrá en contacto contigo antes de confirmar el cambio.
          </p>
          <p>
            Podrás consultar el estado de tu solicitud en cualquier momento desde este mismo apartado.
          </p>
        </div>
      </div>
    </div>
  );
}
