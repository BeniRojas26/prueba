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

  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(true);

  // 1. Obtener la información del cotizador (Backend o LocalStorage)
  useEffect(() => {
    const fetchEventData = async () => {
      try {
        // OPCIÓN A: Si usas localStorage para pasar datos del cotizador al dashboard
        const localData = localStorage.getItem('cotizacion_evento');
        if (localData) {
          setEventData(JSON.parse(localData));
          setLoading(false);
          return;
        }

        // OPCIÓN B: Si te conectas a tu backend (GET /eventos/mi-evento)
        const response = await fetch('/api/eventos/mi-evento');
        const data = await response.json();
        setEventData(data);
      } catch (error) {
        console.error("Error al cargar los datos del evento:", error);
        // Fallback con datos por defecto si ocurre un error
        setEventData({
          fecha_evento: "2027-05-24T18:00:00",
          fecha_evento_formateada: "24 de Mayo, 2027",
          numero_invitados: 150,
          paquete: "Premium",
          duracion_servicio: "6 hrs ilimitadas",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchEventData();
  }, []);

  // 2. Cuenta regresiva dinámica basada en la fecha del evento obtenida
  useEffect(() => {
    if (!eventData?.fecha_evento) return;

    const eventDate = new Date(eventData.fecha_evento);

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
        dias,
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
  }, [eventData]);

  if (loading) {
    return <div className="dashboard-loading">Cargando información de tu evento...</div>;
  }

  // 3. Tarjetas informativas mapeadas con los datos reales
  const infoCardsDynamic = [
    { id: 1, icon: <Calendar size={18} />, title: "Fecha", value: eventData?.fecha_evento_formateada || "Por definir" },
    { id: 2, icon: <Users size={18} />, title: "Invitados", value: `${eventData?.numero_invitados || 0} personas` },
    { id: 3, icon: <GlassWater size={18} />, title: "Paquete", value: eventData?.paquete || "Estándar" },
    { id: 4, icon: <Clock size={18} />, title: "Servicio", value: eventData?.duracion_servicio || "Horas ilimitadas" },
  ];

  // 4. Estados del Timeline (pueden venir del backend o usar defaults)
  const timelineState = eventData?.timeline || {
    cotizacion: TIMELINE_STATUS.COMPLETED,
    anticipo: TIMELINE_STATUS.CURRENT,
    planeacion: TIMELINE_STATUS.PENDING,
    logistica: TIMELINE_STATUS.PENDING,
    montaje: TIMELINE_STATUS.PENDING,
    evento: TIMELINE_STATUS.PENDING
  };

  // 5. Estados del Resumen de Evento
  const eventSummaryState = eventData?.resumen_progreso || {
    detallesEvento: EVENT_STATUS.COMPLETED,
    contactoPrincipal: EVENT_STATUS.COMPLETED,
    mobiliario: EVENT_STATUS.PENDING,
    cocteles: EVENT_STATUS.PENDING,
    logistica: EVENT_STATUS.PENDING,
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

      {/* Fila de Tarjetas Informativas */}
      <div className="dashboard-info-cards-grid">
        {infoCardsDynamic.map((card) => (
          <DashboardInfoCard 
            key={card.id}
            icon={card.icon}
            title={card.title}
            value={card.value}
          />
        ))}
      </div>

      {/* Sección Timeline del Evento */}
      <div className="dashboard-card dashboard-timeline-card">
        <h2>Timeline del Evento</h2>
        
        <div className="dashboard-timeline-wrapper">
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

      {/* Sección Inferior */}
      <div className="dashboard-bottom-section">
        <div className="dashboard-payment-column">
          <DashboardPaymentSummary status={eventData?.estado_pago || PAYMENT_STATUS.ANTICIPO_PENDIENTE} />
        </div>

        <div className="dashboard-event-summary-column">
          <DashboardEventSummary eventSummaryState={eventSummaryState} />
        </div>
      </div>

      <DashboardEventLocation />
    </div>
  );
}