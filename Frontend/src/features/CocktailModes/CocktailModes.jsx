import { useState, useEffect } from "react";
import "./CocktailModes.css";

export default function CocktailModes() {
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
        const API_URL =
          import.meta.env.VITE_API_URL ||
          "https://barfest-gcwt.vercel.app";

        const response = await fetch(
          `${API_URL}/api/landing/modalities`
        );

        if (!response.ok) {
          throw new Error(
            `Error HTTP ${response.status}: ${response.statusText}`
          );
        }

        const data = await response.json();

        const normalized = Array.isArray(data)
          ? data.map((item, index) => ({
            id: item.id ?? index + 1,
            title: item.title || "Modalidad",
            description:
              item.description ||
              "Experiencia personalizada para tu evento.",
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
                    <h3>{formatTitle(mode.title)}</h3>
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
              <p className="modal-description">{selectedMode.description}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
