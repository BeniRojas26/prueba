import { ChevronLeft, ChevronRight } from 'lucide-react';
import CarouselCard from './CarouselCard';
import CarouselDots from './CarouselDots';

export default function Carousel({ items, activeIndex, selectedId, onCardClick, onDotClick }) {
  const total = items.length;
  
  // Calcular el anterior y siguiente de forma circular
  const prevIndex = (activeIndex - 1 + total) % total;
  const nextIndex = (activeIndex + 1) % total;

  const getCardClass = (index) => {
    if (index === activeIndex) return "carousel-card active-card";
    if (index === prevIndex) return "carousel-card prev-card";
    if (index === nextIndex) return "carousel-card next-card";
    return "carousel-card hidden-card";
  };

  return (
    <div className="carousel-3d-wrapper">
      <button
        className="carousel-nav-btn prev-btn"
        onClick={() => onCardClick(prevIndex)}
        aria-label="Anterior"
      >
        <ChevronLeft size={20} className="carousel-nav-icon" />
      </button>

      <div className="carousel-3d-track">
        {items.map((item, index) => {
          const cardClass = getCardClass(index);
          const itemId = item.id_mobiliario ?? item.id;
          const isSelected = index === activeIndex && itemId === selectedId;
          return (
            <CarouselCard
              key={itemId}
              item={item}
              cardClass={cardClass}
              isSelected={isSelected}
              onClick={() => onCardClick(index)}
            />
          );
        })}
      </div>

      <button
        className="carousel-nav-btn next-btn"
        onClick={() => onCardClick(nextIndex)}
        aria-label="Siguiente"
      >
        <ChevronRight size={20} className="carousel-nav-icon" />
      </button>

      <CarouselDots
        total={total}
        activeIndex={activeIndex}
        onDotClick={onDotClick}
      />
    </div>
  );
}

