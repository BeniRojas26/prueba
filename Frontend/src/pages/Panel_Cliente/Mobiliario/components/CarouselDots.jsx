import React from 'react';

export default function CarouselDots({ total, activeIndex, onDotClick }) {
  const dots = Array.from({ length: total });
  
  return (
    <div className="carousel-3d-indicators">
      {dots.map((_, index) => (
        <button
          key={index}
          className={`indicator-dot-3d ${index === activeIndex ? 'active' : ''}`}
          onClick={() => onDotClick(index)}
          aria-label={`Ir a la tarjeta ${index + 1}`}
        />
      ))}
    </div>
  );
}
