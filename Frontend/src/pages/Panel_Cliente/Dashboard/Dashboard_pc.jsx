import React, { useState, useEffect } from 'react';
import { Calendar, Users, GlassWater, Clock } from 'lucide-react';
import DashboardHeader from './components/DashboardHeader';
import EventSelector from './components/EventSelector';
import DashboardInfoCard from './components/DashboardInfoCard';
import TimelineStep from './components/TimelineStep';
import DashboardPaymentSummary from './components/DashboardPaymentSummary';
import DashboardEventSummary from './components/DashboardEventSummary';
import DashboardEventLocation from './components/DashboardEventLocation';
import { TIMELINE_STATUS } from '../../../constants/timelineStatus';
import { TIMELINE_STEPS } from './components/timelineConfig';
import { PAYMENT_STATUS } from '../../../constants/paymentStatus';
import { EVENT_STATUS } from '../../../constants/eventStatus';
import './Dashboard_pc.css';

export default function DashboardClient() {
  const [timeLeft, setTimeLeft] = useState({
    dias: 0,
    horas: "00",
    minutos: "00",
    segundos: "00"
  });

  useEffect(() => {
    // TODO:
    // Obtener la fecha del evento desde el backend (GET /eventos/mi-evento)
    // y utilizarla como fecha objetivo para la cuenta regresiva.
    // Usamos una fecha en el futuro (24 de Mayo de 2027) para simular la cuenta regresiva activa.
    const eventDate = new Date("2027-05-24T18:00:00");

    const calculateTimeLeft = () => {
      const difference = eventDate.getTime() - new Date().getTime();
      
      if (difference <= 0) {
        setTimeLeft({
          dias: 0,
          horas: "00",
          minutos: "00",
          segundos: "00"
        });
        return false;
      }

      const dias = Math.floor(difference / (1000 * 60 * 60 * 24));
      const horas = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutos = Math.floor((difference / 1000 / 60) % 60);
      const segundos = Math.floor((difference / 1000) % 60);

      const formatNumber = (num) => String(num).padStart(2, '0');

      setTimeLeft({
        dias: dias,
        horas: formatNumber(horas),
        minutos: formatNumber(minutos),
        segundos: formatNumber(segundos)
      });

      return true;
    };

    const shouldContinue = calculateTimeLeft();
    if (!shouldContinue) return;

    const interval = setInterval(() => {
      const active = calculateTimeLeft();
      if (!active) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // TODO:
  // Obtener estos datos desde el endpoint del evento seleccionado:
  //
  // fecha_evento
  // numero_invitados
  // paquete
  // duracion_servicio
  const infoCardsMock = [
    { id: 1, icon: <Calendar size={18} />, title: "Fecha", value: "15 de Marzo, 2025" },
    { id: 2, icon: <Users size={18} />, title: "Invitados", value: "150 personas" },
    { id: 3, icon: <GlassWater size={18} />, title: "Paquete", value: "Premium" },
    { id: 4, icon: <Clock size={18} />, title: "Servicio", value: "6 hrs ilimitadas" },
  ];

  // TODO:
  // Consumir GET /eventos/{id}
  //
  // El backend devolverá:
  //
  // {
  //    cotizacion: "...",
  //    anticipo: "...",
  //    planeacion: "...",
  //    logistica: "...",
  //    montaje: "...",
  //    evento: "..."
  // }
  //
  // El Timeline debe actualizar automáticamente el estado de cada etapa.
  const timelineState = {
    cotizacion: TIMELINE_STATUS.COMPLETED,
    anticipo: TIMELINE_STATUS.COMPLETED,
    planeacion: TIMELINE_STATUS.CURRENT,
    logistica: TIMELINE_STATUS.PENDING,
    montaje: TIMELINE_STATUS.PENDING,
    evento: TIMELINE_STATUS.PENDING
  };

  // TODO:
  //
  // Obtener el progreso del cliente desde:
  //
  // GET /cliente/resumen
  //
  // El backend devolverá:
  //
  // detallesEvento
  // contactoPrincipal
  // mobiliario
  // cocteles
  // logistica
  // pagos
  // encuesta
  //
  // El componente deberá actualizar automáticamente los estados sin modificar el JSX.
  const eventSummaryState = {
    detallesEvento: EVENT_STATUS.COMPLETED,
    contactoPrincipal: EVENT_STATUS.COMPLETED,
    mobiliario: EVENT_STATUS.COMPLETED,
    cocteles: EVENT_STATUS.COMPLETED,
    logistica: EVENT_STATUS.CURRENT,
    pagos: EVENT_STATUS.PENDING,
    encuesta: EVENT_STATUS.PENDING
  };

  return (
    <div className="dashboard-page-container">
      <DashboardHeader />
      <EventSelector />
      
      {/* Tarjeta de Cuenta Regresiva */}
      <div className="dashboard-countdown-card">
        <span className="countdown-card-legend">Tu evento es en</span>
        
        <div className="countdown-timer-row">
          <div className="countdown-time-block">
            <span className="countdown-number">{timeLeft.dias}</span>
            <span className="countdown-label">días</span>
          </div>
          
          <div className="countdown-time-block">
            <span className="countdown-number">{timeLeft.horas}</span>
            <span className="countdown-label">horas</span>
          </div>
          
          <div className="countdown-time-block">
            <span className="countdown-number">{timeLeft.minutos}</span>
            <span className="countdown-label">minutos</span>
          </div>

          <div className="countdown-time-block">
            <span className="countdown-number">{timeLeft.segundos}</span>
            <span className="countdown-label">segundos</span>
          </div>
        </div>
      </div>

      {/* ORDEN DE RENDERIZADO: 4. Fila de Tarjetas Informativas */}
      <div className="dashboard-info-cards-grid">
        {infoCardsMock.map((card) => (
          <DashboardInfoCard 
            key={card.id}
            icon={card.icon}
            title={card.title}
            value={card.value}
          />
        ))}
      </div>

      {/* ORDEN DE RENDERIZADO: 5. Sección Timeline del Evento (Renderizada inmediatamente después de las tarjetas) */}
      <div className="dashboard-card dashboard-timeline-card">
        <h2>Timeline del Evento</h2>
        
        <div className="dashboard-timeline-wrapper">
          {/* Línea horizontal continua */}
          <div className="dashboard-timeline-connector-line"></div>
          
          <div className="dashboard-timeline-steps-list">
            {TIMELINE_STEPS.map((step) => (
              <TimelineStep 
                key={step.id}
                title={step.title}
                status={timelineState[step.key]}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ORDEN DE RENDERIZADO: 6. Sección Inferior (Distribución de dos columnas) */}
      <div className="dashboard-bottom-section">
        {/* Columna Izquierda: Resumen de Pago */}
        <div className="dashboard-payment-column">
          <DashboardPaymentSummary status={PAYMENT_STATUS.ANTICIPO_PENDIENTE} />
        </div>

        {/* Columna Derecha: Resumen de tu evento */}
        <div className="dashboard-event-summary-column">
          <DashboardEventSummary eventSummaryState={eventSummaryState} />
        </div>
      </div>

      {/* ORDEN DE RENDERIZADO: 7. Ubicación del Evento (Ocupando todo el ancho) */}
      <DashboardEventLocation />
    </div>
  );
}
