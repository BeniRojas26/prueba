import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import CocktailCard from './CocktailCard';
import CarouselDots from './CarouselDots';

export default function IncludedCarousel({ 
  coctelesList = [], 
  onSelectCocktail, 
  selectedList = [],
  isOutOfPackage = false 
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = coctelesList.length;

  // Reset active index if coctelesList changes (e.g. package changed)
  useEffect(() => {
    setActiveIndex(0);
  }, [coctelesList]);

  const handlePrev = () => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleDotClick = (index) => {
    setActiveIndex(index);
  };

  const handleCardClick = (index) => {
    if (index !== activeIndex) {
      setActiveIndex(index);
    } else if (onSelectCocktail) {
      onSelectCocktail(coctelesList[index]);
    }
  };

  const getCardClass = (index) => {
    const baseClass = "cocktail-card-container";
    if (index === activeIndex) return `${baseClass} active-card`;
    
    const prevIndex = (activeIndex - 1 + total) % total;
    const nextIndex = (activeIndex + 1) % total;

    if (index === prevIndex) return `${baseClass} prev-card`;
    if (index === nextIndex) return `${baseClass} next-card`;

    return `${baseClass} hidden-card`;
  };

  if (total === 0) return null;

  return (
    <div className="carousel-3d-wrapper">
      <div className="carousel-3d-track">
        <button
          className="carousel-nav-btn prev-btn"
          onClick={handlePrev}
          aria-label="Anterior"
        >
          <ChevronLeft size={20} className="carousel-nav-icon" />
        </button>

        {coctelesList.map((item, index) => {
          const cardClass = getCardClass(index);
          const isSelected = selectedList.some(selected => selected.id === item.id);
          return (
            <CocktailCard
              key={item.id}
              item={item}
              cardClass={cardClass}
              isSelected={isSelected}
              isOutOfPackage={isOutOfPackage}
              onClick={() => handleCardClick(index)}
            />
          );
        })}

        <button
          className="carousel-nav-btn next-btn"
          onClick={handleNext}
          aria-label="Siguiente"
        >
          <ChevronRight size={20} className="carousel-nav-icon" />
        </button>
      </div>

      <CarouselDots
        total={total}
        activeIndex={activeIndex}
        onDotClick={handleDotClick}
      />
    </div>
  );
}
