import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './BannerEditor.css';
import { 
  ArrowLeft, 
  Trash2, 
  Plus, 
  Monitor, 
  Smartphone, 
  X, 
  Image as ImageIcon,
  Wine
} from 'lucide-react';

export default function BannerEditor() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [deviceView, setDeviceView] = useState("desktop");
  const [message, setMessage] = useState("");

  // ESTADOS PARA MODALES
  const [activeModal, setActiveModal] = useState(null); 
  const [newStatInput, setNewStatInput] = useState({ number: "", label: "" });
  const [newHighlightInput, setNewHighlightInput] = useState({ title: "" });

  // ESTADO DINÁMICO COMPLETAMENTE VACÍO (0% estático)
  const [bannerData, setBannerData] = useState({
    bg_image_url: "",
    tagline: "",
    title: "",
    subtitle: "",
    button_text: "",
    button_text_2: "",
    highlights: [],
    stats: []
  });

  // CARGAR DATOS
  useEffect(() => {
    const fetchBannerData = async () => {
      setLoading(true);
      try {
        const savedData = localStorage.getItem('barfest_banner_data');
        if (savedData) {
          setBannerData(JSON.parse(savedData));
        }
      } catch (error) {
        console.error("Error al cargar datos del banner:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBannerData();
  }, []);

  // GUARDAR CAMBIOS Y VOLVER A LANDING PAGE
  const handleSaveBanner = async () => {
    try {
      localStorage.setItem('barfest_banner_data', JSON.stringify(bannerData));
      setMessage("¡Cambios guardados exitosamente!");
      setTimeout(() => {
        setMessage("");
        navigate('/admin/landing-page'); // Redirige a la landing page tras guardar
      }, 1000);
    } catch (error) {
      console.error("Error al guardar:", error);
    }
  };

  // NAVEGACIÓN DIRECTA A LANDING PAGE (Sustituye historial previo)
  const handleGoToLandingPage = () => {
    navigate('/admin/landing-page'); 
  };

  const handleAddStatSubmit = (e) => {
    e.preventDefault();
    if (!newStatInput.number || !newStatInput.label) return;
    setBannerData({
      ...bannerData,
      stats: [...bannerData.stats, { id: Date.now(), ...newStatInput }]
    });
    setNewStatInput({ number: "", label: "" });
    setActiveModal(null);
  };

  const handleAddHighlightSubmit = (e) => {
    e.preventDefault();
    if (!newHighlightInput.title) return;
    setBannerData({
      ...bannerData,
      highlights: [...bannerData.highlights, { id: Date.now(), title: newHighlightInput.title }]
    });
    setNewHighlightInput({ title: "" });
    setActiveModal(null);
  };

  if (loading) {
    return <div className="banner-editor-loading">Cargando información...</div>;
  }

  return (
    <div className="banner-editor-page">
      
      {/* CABECERA (Transparente/Sin caja blanca) */}
      <header className="content-header">
        <div className="header-title-area">
          <button 
            type="button" 
            className="back-arrow-btn" 
            onClick={handleGoToLandingPage} 
            title="Volver a Landing Page"
          >
            <ArrowLeft size={22} />
          </button>
          <div>
            <h1 className="serif-title">Banner principal</h1>
            <p className="subtitle">Administra y personaliza el contenido de tu página principal</p>
          </div>
        </div>
        <div className="header-actions">
          <button type="button" className="btn-cancel" onClick={handleGoToLandingPage}>
            Cancelar
          </button>
          <button type="button" className="btn-save" onClick={handleSaveBanner}>
            Guardar cambios
          </button>
        </div>
      </header>

      {message && <div className="success-banner-msg">{message}</div>}

      {/* GRID DE CONTENIDO DE ANCHO COMPLETO */}
      <div className="editor-grid">
        
        {/* COLUMNA IZQUIERDA */}
        <div className="editor-column">
          {/* 1. Imagen de fondo */}
          <div className="editor-card">
            <h3 className="serif-subtitle">1. Imagen de fondo</h3>
            <div className="bg-image-preview-container">
              {bannerData.bg_image_url ? (
                <img src={bannerData.bg_image_url} alt="Fondo Banner" className="bg-preview-img" />
              ) : (
                <div className="bg-placeholder-text">Sin imagen de fondo seleccionada</div>
              )}
              <label htmlFor="bg-file-input" className="btn-change-image">
                <ImageIcon size={14} /> Cambiar imagen
              </label>
              <input 
                id="bg-file-input" 
                type="file" 
                accept="image/*" 
                style={{ display: 'none' }} 
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) setBannerData({ ...bannerData, bg_image_url: URL.createObjectURL(file) });
                }} 
              />
            </div>
          </div>

          {/* 2. Contenido del banner */}
          <div className="editor-card">
            <h3 className="serif-subtitle">2. Contenido del banner</h3>
            <div className="form-group">
              <label>Etiqueta superior</label>
              <input 
                type="text" 
                placeholder="Escribe la etiqueta..."
                value={bannerData.tagline} 
                onChange={(e) => setBannerData({ ...bannerData, tagline: e.target.value })} 
              />
            </div>
            <div className="form-group">
              <label>Título principal</label>
              <input 
                type="text" 
                placeholder="Escribe el título..."
                value={bannerData.title} 
                onChange={(e) => setBannerData({ ...bannerData, title: e.target.value })} 
              />
            </div>
            <div className="form-group">
              <label>Descripción</label>
              <textarea 
                rows="3" 
                placeholder="Escribe una descripción..."
                value={bannerData.subtitle} 
                onChange={(e) => setBannerData({ ...bannerData, subtitle: e.target.value })} 
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Texto botón 1</label>
                <input 
                  type="text" 
                  placeholder="Texto botón 1..."
                  value={bannerData.button_text} 
                  onChange={(e) => setBannerData({ ...bannerData, button_text: e.target.value })} 
                />
              </div>
              <div className="form-group">
                <label>Texto botón 2</label>
                <input 
                  type="text" 
                  placeholder="Texto botón 2..."
                  value={bannerData.button_text_2} 
                  onChange={(e) => setBannerData({ ...bannerData, button_text_2: e.target.value })} 
                />
              </div>
            </div>
          </div>

          {/* 3. Datos destacados */}
          <div className="editor-card">
            <h3 className="serif-subtitle">3. Datos (parte inferior)</h3>
            <div className="list-items-container">
              {bannerData.highlights.length === 0 ? (
                <p className="empty-state-text">No hay datos registrados en la base de datos.</p>
              ) : (
                bannerData.highlights.map((item) => (
                  <div key={item.id} className="item-row">
                    <span className="item-title-text">{item.title}</span>
                    <button type="button" className="btn-action-icon" onClick={() => setBannerData({
                      ...bannerData,
                      highlights: bannerData.highlights.filter(h => h.id !== item.id)
                    })}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
            <button type="button" className="btn-dark-pill" onClick={() => setActiveModal("highlight")}>
              <Plus size={16} /> Agregar dato
            </button>
          </div>
        </div>

        {/* COLUMNA DERECHA */}
        <div className="editor-column">
          {/* 4. Vista previa */}
          <div className="editor-card">
            <div className="preview-header">
              <h3 className="serif-subtitle" style={{ margin: 0 }}>4. Vista previa</h3>
              <div className="device-toggles">
                <button type="button" className={`btn-device ${deviceView === 'desktop' ? 'active' : ''}`} onClick={() => setDeviceView("desktop")}>
                  <Monitor size={16} />
                </button>
                <button type="button" className={`btn-device ${deviceView === 'mobile' ? 'active' : ''}`} onClick={() => setDeviceView("mobile")}>
                  <Smartphone size={16} />
                </button>
              </div>
            </div>

            <div className="live-preview-container">
              <div className={`mockup-frame ${deviceView}`}>
                <div 
                  className="mockup-hero" 
                  style={{
                    backgroundImage: bannerData.bg_image_url ? `url(${bannerData.bg_image_url})` : 'none',
                    backgroundColor: '#f2f2f4'
                  }}
                >
                  <div className="mockup-overlay">
                    {bannerData.tagline && (
                      <div className="mockup-pill-tag">
                        🍸 {bannerData.tagline}
                      </div>
                    )}

                    {bannerData.title && (
                      <h2 className="mockup-title">{bannerData.title}</h2>
                    )}

                    <div className="mockup-buttons">
                      {bannerData.button_text && (
                        <button type="button" className="mockup-btn-primary">
                          {bannerData.button_text.toUpperCase()} <Wine size={12} style={{ marginLeft: 4 }} />
                        </button>
                      )}
                      {bannerData.button_text_2 && (
                        <button type="button" className="mockup-btn-secondary">
                          {bannerData.button_text_2.toUpperCase()}
                        </button>
                      )}
                    </div>

                    {bannerData.stats.length > 0 && (
                      <div className="mockup-stats-bar">
                        {bannerData.stats.map((st) => (
                          <div key={st.id} className="mockup-stat-item">
                            <span className="mockup-stat-num">{st.number}</span>
                            <span className="mockup-stat-lbl">{st.label}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 5. Estadísticas */}
          <div className="editor-card">
            <h3 className="serif-subtitle">5. Estadísticas (parte inferior)</h3>
            <div className="list-items-container">
              {bannerData.stats.length === 0 ? (
                <p className="empty-state-text">No hay estadísticas guardadas en la base de datos.</p>
              ) : (
                bannerData.stats.map((stat) => (
                  <div key={stat.id} className="item-row">
                    <div className="stat-info">
                      <span className="stat-number">{stat.number}</span>
                      <span className="stat-label">{stat.label}</span>
                    </div>
                    <button type="button" className="btn-action-icon" onClick={() => setBannerData({
                      ...bannerData,
                      stats: bannerData.stats.filter(s => s.id !== stat.id)
                    })}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
            <button type="button" className="btn-dark-pill" onClick={() => setActiveModal("stat")}>
              <Plus size={16} /> Agregar dato
            </button>
          </div>
        </div>

      </div>

      {/* MODALES */}
      {activeModal === "highlight" && (
        <div className="modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-container">
              <div>
                <h2 className="modal-header-title">Agregar destacado</h2>
                <p className="modal-header-subtitle">Ingresa un servicio o destacado para el footer</p>
              </div>
              <button type="button" className="modal-close-btn" onClick={() => setActiveModal(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="form-group">
              <label>TÍTULO / TEXTO</label>
              <input 
                type="text" 
                placeholder="Ej. CARAJILLOS PARA TU EVENTO"
                value={newHighlightInput.title} 
                onChange={(e) => setNewHighlightInput({ ...newHighlightInput, title: e.target.value })} 
              />
            </div>

            <div className="modal-actions">
              <button type="button" className="btn-modal-cancel" onClick={() => setActiveModal(null)}>Cancelar</button>
              <button type="button" className="btn-modal-submit" onClick={handleAddHighlightSubmit}>Agregar dato</button>
            </div>
          </div>
        </div>
      )}

      {activeModal === "stat" && (
        <div className="modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-container">
              <div>
                <h2 className="modal-header-title">Agregar dato</h2>
                <p className="modal-header-subtitle">Ingresa la estadística que se mostrará en el banner</p>
              </div>
              <button type="button" className="modal-close-btn" onClick={() => setActiveModal(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="form-group">
              <label>ESTADÍSTICA</label>
              <input 
                type="text" 
                placeholder="Ej. 500+"
                value={newStatInput.number} 
                onChange={(e) => setNewStatInput({ ...newStatInput, number: e.target.value })} 
              />
            </div>

            <div className="form-group">
              <label>DATO / ETIQUETA</label>
              <input 
                type="text" 
                placeholder="Ej. EVENTOS EXITOSOS"
                value={newStatInput.label} 
                onChange={(e) => setNewStatInput({ ...newStatInput, label: e.target.value })} 
              />
            </div>

            <div className="modal-actions">
              <button type="button" className="btn-modal-cancel" onClick={() => setActiveModal(null)}>Cancelar</button>
              <button type="button" className="btn-modal-submit" onClick={handleAddStatSubmit}>Agregar dato</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}