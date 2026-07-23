import React, { useState, useEffect } from "react";
import "./CocktailModes.css";

const modesData = [
  {
    id: 1,
    title: "Coctel de Bienvenida",
    subtitle: "Para recepción y romper el hielo",
    image: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80",
    description: "Ideal para dar la bienvenida a tus invitados con una copa insignia fría y decorada a la perfección.",
    duration: "1 - 2 Horas",
    includes: [
      "1 a 2 Cócteles de autor o clásicos a elegir",
      "Cristalería fina seleccionada",
      "Decoración con garnishes de fruta fresca",
      "Bartender dedicado para recepción"
    ]
  },
  {
    id: 2,
    title: "Coctelería 4 hrs ilimitadas",
    subtitle: "El estándar preferido para bodas y galas",
    image: "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=800&q=80",
    description: "Barra libre de coctelería gourmet durante cuatro horas continuas con insumos de alta gama.",
    duration: "4 Horas continuas",
    includes: [
      "Menú de 4 a 6 cócteles a elegir",
      "Hielo de autor e insumos de primera calidad",
      "Barra móvil con iluminación ambiental",
      "Staff de mixólogos capacitados"
    ]
  },
  {
    id: 3,
    title: "Coctelería 6 hrs ilimitadas",
    subtitle: "Experiencia completa para grandes celebraciones",
    image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80",
    description: "Servicio extendido que acompaña a tus invitados desde el coctel inicial hasta el clímax de la noche.",
    duration: "6 Horas continuas",
    includes: [
      "Menú de 8 cócteles (Clásicos + Autor + Shots)",
      "Carajillo bar y barra de shots especiales",
      "Cristalería de cristal tallado ilimitada",
      "Mixólogo principal + Bartenders de apoyo"
    ]
  },
  {
    id: 4,
    title: "Puedes personalizar tu servicio",
    subtitle: "Diseñado exactamente a tu medida",
    image: "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=800&q=80",
    description: "Combina horarios, barras temáticas, maridaje exclusivo o carta de autor desarrollada especialmente para tu evento.",
    duration: "A elegir por el cliente",
    includes: [
      "Diseño de recetas exclusivas con la temática del evento",
      "Elección de mobiliario y estilo de barra",
      "Catas previa para novios o anfitriones",
      "Atención personalizada VIP"
    ]
  }
];

export default function CocktailModes({ onSelectMode }) {
  const [selectedMode, setSelectedMode] = useState(null);

  // Bloquea el scroll de la página cuando el modal está abierto
  useEffect(() => {
    if (selectedMode) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [selectedMode]);

  const handleOpenDetails = (mode) => {
    setSelectedMode(mode);
  };

  const handleCloseModal = () => {
    setSelectedMode(null);
  };

  return (
    <section className="cocktail-modes-wrapper">
      <div className="cocktail-modes-container">
        <div className="cocktail-modes-title">
          <span>COCTELERÍA</span>
          <h2>MODALIDADES</h2>
        </div>

        <div className="modes-grid">
          {modesData.map((mode) => (
            <div className="mode-card" key={mode.id}>
              <div className="mode-card-img-wrapper">
                <img src={mode.image} alt={mode.title} loading="lazy" />
              </div>

              <div className="mode-content">
                <h3>{mode.title}</h3>

                <button 
                  className="mode-details-btn"
                  onClick={() => handleOpenDetails(mode)}
                >
                  VER DETALLES <span>→</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal flotante */}
      {selectedMode && (
        <div className="mode-modal-backdrop" onClick={handleCloseModal}>
          <div className="mode-modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={handleCloseModal}>✕</button>
            
            <div className="modal-img-wrapper">
              <img src={selectedMode.image} alt={selectedMode.title} />
            </div>

            <div className="modal-body">
              <h3>{selectedMode.title}</h3>
              <span className="modal-subtitle">{selectedMode.subtitle} • {selectedMode.duration}</span>
              
              <p className="modal-description">{selectedMode.description}</p>

              <div className="modal-includes-title">¿Qué incluye esta modalidad?</div>
              <ul className="modal-includes-list">
                {selectedMode.includes.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>

              <button 
                className="modal-cotizar-btn"
                onClick={() => {
                  handleCloseModal();
                  if (onSelectMode) onSelectMode(selectedMode);
                }}
              >
                Cotizar Esta Modalidad →
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}