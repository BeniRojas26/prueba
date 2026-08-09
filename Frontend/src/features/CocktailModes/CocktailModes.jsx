import React, { useState, useEffect } from "react";
import "./CocktailModes.css";

export default function CocktailModes({ onSelectMode }) {
  const [modesData, setModesData] = useState([]);
  const [selectedMode, setSelectedMode] = useState(null);
  const [loading, setLoading] = useState(true);

  // Formatea títulos en minúscula dejando solo la primera letra en mayúscula
  const formatTitle = (text) => {
    if (!text) return "";
    const cleanText = text.toLowerCase();
    return cleanText.charAt(0).toUpperCase() + cleanText.slice(1);
  };

  useEffect(() => {
    const fetchModes = async () => {
      try {
        const response = await fetch("/api/landing/modalities");
        const data = await response.json();
        const normalized = Array.isArray(data)
          ? data.map((item, index) => ({
              id: item.id ?? index + 1,
              title: item.title || "Modalidad",
              subtitle: item.description
                ? item.description.slice(0, 60)
                : "Servicio premium",
              description:
                item.description || "Experiencia personalizada para tu evento.",
              duration: "Servicio a medida",
              includes: [
                "Diseño personalizado según tu evento",
                "Atención premium",
                "Servicio exclusivo",
              ],
              image:
                item.image_url ||
                "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80",
            }))
          : [];
        setModesData(normalized);
      } catch (error) {
        console.error("Error cargando modalidades:", error);
        setModesData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchModes();
  }, []);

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
          <span>Coctelería</span>
          <h2>Modalidades</h2>
        </div>

        {loading ? (
          <div className="modes-loading">Cargando modalidades...</div>
        ) : modesData.length === 0 ? (
          <div className="modes-empty">Aún no hay modalidades disponibles.</div>
        ) : (
          <div className="modes-grid">
            {modesData.map((mode) => (
              <div className="mode-card" key={mode.id}>
                <div className="mode-card-img-wrapper">
                  <img src={mode.image} alt={mode.title} loading="lazy" />
                </div>

                <div className="mode-content">
                  <div>
                    <p className="mode-card-kicker">Servicio premium</p>
                    <h3>{formatTitle(mode.title)}</h3>
                    <p className="mode-card-copy">{mode.description}</p>
                  </div>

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
        )}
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
              <h3>{formatTitle(selectedMode.title)}</h3>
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