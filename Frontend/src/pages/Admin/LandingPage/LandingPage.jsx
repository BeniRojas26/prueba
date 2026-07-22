import React, { useState } from 'react';
import './LandingPage.css';

export default function LandingPage() {
  // Estados para simular la edición del banner
    const [etiqueta, setEtiqueta] = useState('MIXOLOGIA PREMIUM PARA TU EVENTO');
    const [titulo, setTitulo] = useState('Haz de tu evento una experiencia inolvidable');
    const [descripcion, setDescripcion] = useState(
    'Elevamos la atmósfera de tus bodas, fiestas y eventos especiales con coctelería artesanal de clase mundial.'
    );
    const [btn1, setBtn1] = useState('Cotizar evento');
    const [btn2, setBtn2] = useState('Ver cocteles');

    return (
    <div className="admin-container">
      {/* SIDEBAR IZQUIERDO */}
        <aside className="sidebar">
        <div className="sidebar-brand">
            <h2>BARFEST</h2>
            <span>MIXOLOGY & EVENTS</span>
            <p className="admin-tag">ADMIN PANEL</p>
        </div>

        <nav className="sidebar-menu">
            <button className="menu-item active">Landing Page</button>
            <button className="menu-item">Dashboard</button>
            <button className="menu-item">Clientes</button>
            <button className="menu-item">Eventos</button>
            <button className="menu-item">Cotizaciones</button>
            <button className="menu-item">Cocteles</button>
            <button className="menu-item">Paquetes</button>
            <button className="menu-item">Encuestas</button>
            <button className="menu-item">Reportes</button>
            <button className="menu-item">Configuracion</button>
        </nav>

        <div className="sidebar-footer">
            <div className="user-profile">
            <div className="avatar-placeholder"></div>
            <div className="user-info">
                <span className="user-name">Administrador</span>
                <span className="user-role">Super Admin</span>
            </div>
        </div>
            <button className="logout-btn">
            <span className="logout-icon">🚪</span> Cerrar Sesión
            </button>
        </div>
        </aside>

      {/* CONTENIDO PRINCIPAL */}
        <main className="main-content">
        {/* Encabezado de la página */}
        <header className="content-header">
            <div className="header-title-area">
            <button className="back-arrow">←</button>
            <div>
                <h1>Banner principal</h1>
                <p className="subtitle">Administra y personaliza el contenido de tu página principal</p>
            </div>
            </div>
        <div className="header-actions">
            <button className="btn-cancel">Cancelar</button>
            <button className="btn-save">Guardar cambios</button>
        </div>
        </header>

        {/* Grid de edición y previsualización */}
        <div className="editor-grid">
        
        {/* COLUMNA IZQUIERDA: FORMULARIOS DE EDICIÓN */}
        <section className="editor-panel">
            {/* 1. Imagen de Fondo */}
            <div className="editor-card">
                <h3>1. Imagen de fondo</h3>
            <div className="banner-image-preview">
                <div className="image-overlay">
                    <button className="btn-change-image">📷 Cambiar imagen</button>
                </div>
            </div>
            </div>

            {/* 2. Contenido del Banner */}
            <div className="editor-card">
                <h3>2. Contenido del banner</h3>
            
            <div className="form-group">
                <label>Etiqueta superior</label>
                <input 
                    type="text" 
                    value={etiqueta} 
                    onChange={(e) => setEtiqueta(e.target.value)} 
                />
            </div>

            <div className="form-group">
                <label>Titulo principal</label>
                <input 
                    type="text" 
                    value={titulo} 
                    onChange={(e) => setTitulo(e.target.value)} 
                />
            </div>

            <div className="form-group">
                <label>Descripción</label>
                <textarea 
                    rows="3"
                    value={descripcion} 
                    onChange={(e) => setDescripcion(e.target.value)} 
                />
            </div>

            <div className="form-row">
                <div className="form-group">
                <label>Texto botón 1</label>
                <input type="text" value={btn1} onChange={(e) => setBtn1(e.target.value)} />
                </div>
                <div className="form-group">
                <label>Texto botón 2</label>
                <input type="text" value={btn2} onChange={(e) => setBtn2(e.target.value)} />
                </div>
            </div>
            </div>

            {/* 3. Datos (Parte Inferior) */}
            <div className="editor-card">
                <h3>3. Datos (parte inferior)</h3>
            <div className="items-list">
                <div className="data-item">
                <div className="data-item-info">
                    <span className="item-icon">🍸</span>
                    <div>
                        <h4>COCTELERÍA</h4>
                        <p>PARA TU EVENTO</p>
                    </div>
                </div>
                    <button className="btn-delete">🗑️</button>
                </div>

                <div className="data-item">
                <div className="data-item-info">
                    <span className="item-icon">🍷</span>
                    <div>
                        <h4>BARRA LIBRE DE COCTEL</h4>
                        <p>PARA TU EVENTO</p>
                    </div>
                </div>
                    <button className="btn-delete">🗑️</button>
                </div>
            </div>
            <button className="btn-add-data">+ Agregar dato</button>
            </div>
            </section>

          {/* COLUMNA DERECHA: VISTA PREVIA (DESKTOP / MOBILE) */}
            <section className="preview-panel">
            <div className="editor-card">
            <div className="preview-header">
                <h3>4. Vista previa</h3>
                <div className="device-selectors">
                    <button className="device-btn active">💻</button>
                    <button className="device-btn">📱</button>
                </div>
            </div>

              {/* Mockup de la Landing Page real editándose en vivo */}
            <div className="live-preview-container">
                <div className="desktop-mockup">
                <div className="mockup-hero">
                    <div className="mockup-nav">BARFEST</div>
                    <div className="mockup-hero-content">
                        <span className="mockup-tag">{etiqueta}</span>
                        <h2 className="mockup-title">{titulo}</h2>
                        <p className="mockup-desc">{descripcion}</p>
                        <div className="mockup-buttons">
                        <button className="mockup-btn-primary">{btn1}</button>
                        <button className="mockup-btn-secondary">{btn2}</button>
                    </div>
                    </div>
                </div>
                </div>
            </div>
            </div>

            {/* 5. Estadísticas */}
            <div className="editor-card stats-card">
                <h3>5. Estadísticas (parte inferior)</h3>
            <div className="stats-list">
                <div className="stat-row">
                <span className="stat-number">500+</span>
                <span className="stat-label">EVENTOS EXITOSOS</span>
                <button className="btn-delete">🗑️</button>
                </div>
                <div className="stat-row">
                <span className="stat-number">50+</span>
                <span className="stat-label">CÓCTELES SIGNATURE</span>
                <button className="btn-delete">🗑️</button>
                </div>
            </div>
            <button className="btn-add-data">+ Agregar dato</button>
            </div>
        </section>

        </div>
        </main>
        </div>
    );
}