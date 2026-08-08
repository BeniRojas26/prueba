import React, { useState, useEffect } from 'react';

export default function Countdown({ targetDate }) {
  const [timeLeft, setTimeLeft] = useState({
    dias: 0,
    horas: "00",
    minutos: "00",
    segundos: "00"
  });

  useEffect(() => {
    if (!targetDate) return;

    const eventDate = new Date(targetDate);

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
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const segundos = Math.floor((difference / 1000) % 60);

      const formatNumber = (num) => String(num).padStart(2, '0');

      setTimeLeft({
        dias: dias,
        horas: formatNumber(horas),
        minutos: formatNumber(minutes),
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
  }, [targetDate]);

  return (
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
  );
}
