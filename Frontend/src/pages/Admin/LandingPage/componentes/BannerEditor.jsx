import React, { useState } from 'react';
import './BannerEditor.css';
import { ArrowLeft, Trash2, Plus, Monitor, Smartphone, Image as ImageIcon } from 'lucide-react';

export default function BannerEditor() {
  const [vistaActual, setVistaActual] = useState("banner");
  const [deviceView, setDeviceView] = useState("desktop");
  const [message, setMessage] = useState("");

  // ESTADOS PARA MODALES
  const [activeModal, setActiveModal] = useState(null); // 'highlight' | 'stat' | null
  const [newStatInput, setNewStatInput] = useState({ number: "500+", label: "EVENTOS EXITOSOS" });
  const [newHighlightInput, setNewHighlightInput] = useState({ title: "NUEVO SERVICIO" });

  const [bannerData, setBannerData] = useState({
    bg_image_url: "",
    tagline: "BARFEST PRESENTA",
    title: "Servicio de Bar Móvil & Mixología",
    subtitle: "Llevamos la mejor experiencia de coctelería a tus eventos.",
    button_text: "Cotizar evento",
    button_text_2: "Ver menú",
    highlights: [
      { id: 1, title: "CARAJILLOS PARA TU EVENTO" }
    ],
    stats: [
      { id: 1, number: "500+", label: "EVENTOS REALIZADOS" },
      { id: 2, number: "100%", label: "SATISFACCIÓN" }
    ]
  });

  const handleSaveBanner = () => {
    setMessage("¡Cambios guardados exitosamente!");
    setTimeout(() => setMessage(""), 3000);
  };

  // AGREGAR ESTADÍSTICA (SECCIÓN 5)
  const handleAddStatSubmit = (e) => {
    e.preventDefault();
    if (!newStatInput.number || !newStatInput.label) return;
    setBannerData({
      ...bannerData,
      stats: [...bannerData.stats, { id: Date.now(), ...newStatInput }]
    });
    setActiveModal(null);
  };

  // AGREGAR DATO HIGHLIGHT (SECCIÓN 3)
  const handleAddHighlightSubmit = (e) => {
    e.preventDefault();
    if (!newHighlightInput.title) return;
    setBannerData({
      ...bannerData,
      highlights: [...bannerData.highlights, { id: Date.now(), title: newHighlightInput.title }]
    });
    setActiveModal(null);
  };

  return (
    <div className="banner-editor">
      {/* CABECERA */}
      <header className="content-header">
        <div className="header-title-area">
          <button type="button" className="back-arrow-btn" onClick={() => setVistaActual("menu")}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="serif-title">Banner principal</h1>
            <p className="subtitle">Administra y personaliza el contenido de tu página principal</p>
          </div>
        </div>
        <div className="header-actions">
          <button type="button" className="btn-cancel">Cancelar</button>
          <button type="button" className="btn-save" onClick={handleSaveBanner}>Guardar cambios</button>
        </div>
      </header>

      {message && <p style={{ color: 'green', fontWeight: 'bold' }}>{message}</p>}

      {/* GRID DOS COLUMNAS */}
      <div className="editor-grid">
        
        {/* COLUMNA IZQUIERDA */}
        <div>
          {/* 1. Imagen de fondo */}
          <div className="editor-card">
            <h3 className="serif-subtitle">1. Imagen de fondo</h3>
            <div className="bg-image-preview-container">
              {bannerData.bg_image_url && (
                <img src={bannerData.bg_image_url} alt="Fondo" className="bg-preview-img" />
              )}
              <label htmlFor="bg-file-input" className="btn-change-image">
                <ImageIcon size={14} /> Cambiar imagen
              </label>
              <input id="bg-file-input" type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => {
                const file = e.target.files[0];
                if (file) setBannerData({ ...bannerData, bg_image_url: URL.createObjectURL(file) });
              }} />
            </div>
          </div>

          {/* 2. Contenido */}
          <div className="editor-card">
            <h3 className="serif-subtitle">2. Contenido del banner</h3>
            <div className="form-group">
              <label>Etiqueta superior</label>
              <input type="text" value={bannerData.tagline} onChange={(e) => setBannerData({ ...bannerData, tagline: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Título principal</label>
              <input type="text" value={bannerData.title} onChange={(e) => setBannerData({ ...bannerData, title: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Descripción</label>
              <textarea rows="3" value={bannerData.subtitle} onChange={(e) => setBannerData({ ...bannerData, subtitle: e.target.value })} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Texto botón 1</label>
                <input type="text" value={bannerData.button_text} onChange={(e) => setBannerData({ ...bannerData, button_text: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Texto botón 2</label>
                <input type="text" value={bannerData.button_text_2} onChange={(e) => setBannerData({ ...bannerData, button_text_2: e.target.value })} />
              </div>
            </div>
          </div>

          {/* 3. Datos (parte inferior) */}
          <div className="editor-card">
            <h3 className="serif-subtitle">3. Datos (parte inferior)</h3>
            <div className="list-items-container">
              {bannerData.highlights.map((item) => (
                <div key={item.id} className="item-row">
                  <span className="item-title-text">{item.title}</span>
                  <button type="button" className="btn-action-icon" onClick={() => setBannerData({
                    ...bannerData,
                    highlights: bannerData.highlights.filter(h => h.id !== item.id)
                  })}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
            <button type="button" className="btn-dark-pill" onClick={() => setActiveModal("highlight")}>
              <Plus size={16} /> Agregar dato
            </button>
          </div>
        </div>

        {/* COLUMNA DERECHA */}
        <div>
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
                    backgroundColor: '#121212'
                  }}
                >
                  <div className="mockup-overlay">
                    <span className="mockup-tagline">{bannerData.tagline}</span>
                    <h2 className="mockup-title">{bannerData.title}</h2>
                    <p className="mockup-desc">{bannerData.subtitle}</p>
                    <div className="mockup-buttons">
                      <button type="button" className="mockup-btn-primary">{bannerData.button_text}</button>
                      {bannerData.button_text_2 && (
                        <button type="button" className="mockup-btn-secondary">{bannerData.button_text_2}</button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 5. Estadísticas (parte inferior) */}
          <div className="editor-card">
            <h3 className="serif-subtitle">5. Estadísticas (parte inferior)</h3>
            <div className="list-items-container">
              {bannerData.stats.map((stat) => (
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
              ))}
            </div>
            <button type="button" className="btn-dark-pill" onClick={() => setActiveModal("stat")}>
              <Plus size={16} /> Agregar dato
            </button>
          </div>
        </div>

      </div>

      {/* MODAL IDÉNTICO AL PROTOTIPO (SECCIÓN 5) */}
      {activeModal === "stat" && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <button type="button" className="back-arrow-btn" onClick={() => setActiveModal(null)}>
                <ArrowLeft size={18} />
              </button>
              <h2 className="modal-title">Agregar dato</h2>
            </div>

            <div className="form-group">
              <label style={{ fontFamily: 'Playfair Display, serif', fontSize: '0.9rem' }}>Estadística</label>
              <input 
                type="text" 
                value={newStatInput.number} 
                onChange={(e) => setNewStatInput({ ...newStatInput, number: e.target.value })} 
              />
            </div>

            <div className="form-group">
              <label style={{ fontFamily: 'Playfair Display, serif', fontSize: '0.9rem' }}>Dato</label>
              <input 
                type="text" 
                value={newStatInput.label} 
                onChange={(e) => setNewStatInput({ ...newStatInput, label: e.target.value })} 
              />
            </div>

            <div>
              <label style={{ fontFamily: 'Playfair Display, serif', fontSize: '0.9rem', display: 'block', marginBottom: '6px' }}>Vista previa</label>
              <div className="modal-preview-box">
                <span className="modal-preview-number">{newStatInput.number || "500+"}</span>
                <span className="modal-preview-label">{newStatInput.label || "EVENTOS EXITOSOS"}</span>
              </div>
            </div>

            <div className="modal-actions">
              <button type="button" className="btn-modal-cancel" onClick={() => setActiveModal(null)}>Cancelar</button>
              <button type="button" className="btn-modal-submit" onClick={handleAddStatSubmit}>Agregar dato</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PARA SECCIÓN 3 (HIGHLIGHTS) */}
      {activeModal === "highlight" && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <button type="button" className="back-arrow-btn" onClick={() => setActiveModal(null)}>
                <ArrowLeft size={18} />
              </button>
              <h2 className="modal-title">Agregar destacado</h2>
            </div>

            <div className="form-group">
              <label style={{ fontFamily: 'Playfair Display, serif', fontSize: '0.9rem' }}>Título / Texto</label>
              <input 
                type="text" 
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

    </div>
  );
}