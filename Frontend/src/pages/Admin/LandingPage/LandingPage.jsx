import React, { useState, useEffect } from "react";
import "../LandingPage/LandingPage.css"
import Siderbar from "../../../components/Sidebar/Sidebar.jsx";
import { 
  // Bebidas y Gastronomía
  Wine, 
  GlassWater, 
  Beer, 

  // UI y Navegación
  Home, 
  Building2, 
  ArrowLeft, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Plus, 
  Trash2, 
  UploadCloud, 
  Monitor, 
  Sparkles, 

  // Contacto y Comunicación
  Mail, 
  Phone, 
  Smartphone, 
  MessageSquare, 
  MessageCircle, 
  Music2, 
  Share2, 
  Globe 
} from "lucide-react";

const API_BASE_URL = "http://localhost:4000/api";

export default function LandingPage() {
  const [activarMenu, setActivarMenu] = useState("landing");
  const [vistaActual, setVistaActual] = useState("menu");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Estado para controlar la vista previa ("desktop" o "mobile")
  const [deviceView, setDeviceView] = useState("desktop");

  // Estado para controlar el Modal de agregar highlight
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newHighlight, setNewHighlight] = useState({
    icon: "Wine",
    title: "",
    subtitle: "PARA TU EVENTO",
    image_file: null,
    image_url: "",
  });

  const [bannerData, setBannerData] = useState({
    title: "",
    subtitle: "",
    button_text: "",
    button_link: "",
    bg_image_url: "",
    bg_file: null,
    highlights: [
      { id: 1, icon: "Wine", title: "COCTELERÍA", subtitle: "PARA TU EVENTO" },
      { id: 2, icon: "GlassWater", title: "BARRA LIBRE", subtitle: "PARA TU EVENTO" },
      { id: 3, icon: "Beer", title: "SHOTS", subtitle: "PARA TU EVENTO" },
      { id: 4, icon: "Sparkles", title: "CERVEZAS", subtitle: "PARA TU EVENTO" },
    ],
    stats: [
      { id: 1, number: "500+", label: "EVENTOS EXITOSOS" },
      { id: 2, number: "50+", label: "CÓCTELES SIGNATURE" },
      { id: 3, number: "100%", label: "SATISFACCIÓN" },
    ],
  });

  const [modalidades, setModalidades] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [mobiliarios, setMobiliarios] = useState([]);
  const [momentos, setMomentos] = useState([]);
  const [clientes, setClientes] = useState([]);

  const [contacto, setContacto] = useState({
    whatsapp: "",
    email: "",
    instagram_url: "",
    facebook_url: "",
    tiktok_url: "",
  });

  useEffect(() => {
    fetchLandingData();
  }, []);

  const fetchLandingData = async () => {
    setLoading(true);
    try {
      const [
        resBanner,
        resModalidades,
        resServicios,
        resMobiliario,
        resMomentos,
        resClientes,
        resContacto,
      ] = await Promise.all([
        fetch(`${API_BASE_URL}/landing/hero`),
        fetch(`${API_BASE_URL}/modalidades`),
        fetch(`${API_BASE_URL}/servicios`),
        fetch(`${API_BASE_URL}/mobiliario`),
        fetch(`${API_BASE_URL}/momentos`),
        fetch(`${API_BASE_URL}/clientes`),
        fetch(`${API_BASE_URL}/contact`),
      ]);

      if (resBanner.ok) {
        const data = await resBanner.json();
        setBannerData((prev) => ({
          ...prev,
          title: data.title || "",
          subtitle: data.subtitle || "",
          button_text: data.button_text || "",
          button_link: data.button_link || "",
          bg_image_url: data.bg_image_url || "",
        }));
      }

      if (resModalidades.ok) setModalidades(await resModalidades.json());
      if (resServicios.ok) setServicios(await resServicios.json());
      if (resMobiliario.ok) setMobiliarios(await resMobiliario.json());
      if (resMomentos.ok) setMomentos(await resMomentos.json());
      if (resClientes.ok) setClientes(await resClientes.json());
      if (resContacto.ok) setContacto(await resContacto.json());
    } catch (error) {
      console.error(error);
      setMessage("Error cargando información");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBanner = async () => {
    setMessage("Guardando...");

    try {
      const formData = new FormData();

      formData.append("title", bannerData.title);
      formData.append("subtitle", bannerData.subtitle);
      formData.append("button_text", bannerData.button_text);
      formData.append("button_link", bannerData.button_link);

      // Guardar arrays JSON
      formData.append("highlights", JSON.stringify(bannerData.highlights));

      formData.append("stats", JSON.stringify(bannerData.stats));

      if (bannerData.bg_file) {
        formData.append("image", bannerData.bg_file);
      } else {
        formData.append("bg_image_url", bannerData.bg_image_url);
      }
      bannerData.highlights.forEach((item, index) => {
        if (item.image_file) {
          formData.append(`highlight_${index}`, item.image_file);
        }
      });

      const response = await fetch(`${API_BASE_URL}/landing/hero`, {
        method: "PUT",
        body: formData,
      });

      if (response.ok) {
        const responseData = await response.json();

        setBannerData((prev) => ({
          ...prev,
          title: responseData.data.title,
          subtitle: responseData.data.subtitle,
          button_text: responseData.data.button_text,
          button_link: responseData.data.button_link,
          bg_image_url: responseData.data.bg_image_url,
          highlights: responseData.data.highlights,
          stats: responseData.data.stats,
          bg_file: null,
        }));

        setMessage("Hero actualizado correctamente");

        await fetchLandingData();

        setTimeout(() => {
          setVistaActual("menu");
        }, 1000);
      } else {
        const error = await response.json();
        console.log(error);
        setMessage(error.message || "Error al guardar");
      }
    } catch (error) {
      console.error(error);
      setMessage("Error de conexión");
    }
  };

  const getColeccionActual = () => {
    switch (vistaActual) {
      case "modalidades":
        return modalidades;
      case "servicios":
        return servicios;
      case "mobiliario":
        return mobiliarios;
      case "momentos":
        return momentos;
      case "clientes":
        return clientes;
      default:
        return [];
    }
  };

  const handleOpenModal = () => {
    setNewHighlight({
      icon: "Wine",
      title: "",
      subtitle: "PARA TU EVENTO",
      image_file: null,
      image_url: "",
    });
    setIsModalOpen(true);
  };

  const handleSaveNewHighlight = () => {
    if (!newHighlight.title) return;
    setBannerData((prev) => ({
      ...prev,
      highlights: [
        ...prev.highlights,
        {
          id: Date.now(),
          icon: newHighlight.icon,
          title: newHighlight.title.toUpperCase(),
          subtitle: newHighlight.subtitle.toUpperCase(),
          image_file: newHighlight.image_file,
          image_url: newHighlight.image_url,
        },
      ],
    }));
    setIsModalOpen(false);
  };

  const handleRemoveHighlight = (id) => {
    setBannerData((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((item) => item.id !== id),
    }));
  };

  const handleAddStat = () => {
    setBannerData((prev) => ({
      ...prev,
      stats: [
        ...prev.stats,
        {
          id: Date.now(),
          number: "",
          label: "",
        },
      ],
    }));
  };

  const handleRemoveStat = (id) => {
    setBannerData((prev) => ({
      ...prev,
      stats: prev.stats.filter((item) => item.id !== id),
    }));
  };

  return (
    <div className="admin-container">
      <Siderbar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />

      <main className="main-content">
        {loading && (
          <div
            className="loading-container"
            style={{ textAlign: "center", padding: "20px" }}
          >
            <p>Cargando información...</p>
          </div>
        )}

        {/* VISTA 1: GRID PRINCIPAL DE TARJETAS */}
        {!loading && vistaActual === "menu" && (
          <div className="dashboard-sections">
            <header className="content-header-main">
              <h1>Landing Page</h1>
            </header>

            {message && <p className="status-message">{message}</p>}

            <div className="sections-grid">
              <div className="section-card">
                <div className="card-header">
                  <span className="card-icon"><Home /></span>
                  <h3>Banner principal</h3>
                </div>
                <p className="card-desc">
                  Edita la imagen principal, títulos, descripción y botones del
                  inicio.
                </p>
                <div className="card-preview-thumb banner-thumb"></div>
                <button
                  className="btn-edit"
                  onClick={() => {
                    setMessage("");
                    setVistaActual("banner");
                  }}
                >
                  Editar
                </button>
              </div>

              <div className="section-card">
                <div className="card-header">
                  <span className="card-icon"><Wine /></span>
                  <h3>Modalidades de coctelería</h3>
                </div>
                <p className="card-desc">
                  Administra las modalidades que ofrecemos de tu coctelería.
                </p>
                <div className="card-preview-thumb grid-4-thumb"></div>
                <button
                  className="btn-edit"
                  onClick={() => setVistaActual("modalidades")}
                >
                  Editar
                </button>
              </div>

              <div className="section-card">
                <div className="card-header">
                  <span className="card-icon"><GlassWater /></span>
                  <h3>Servicios</h3>
                </div>
                <p className="card-desc">
                  Administra los servicios que ofrecemos en tu landing page.
                </p>
                <div className="card-preview-thumb grid-4-thumb"></div>
                <button
                  className="btn-edit"
                  onClick={() => setVistaActual("servicios")}
                >
                  Editar
                </button>
              </div>

              <div className="section-card">
                <div className="card-header">
                  <span className="card-icon"><Building2 /></span>
                  <h3>Catálogo de mobiliario</h3>
                </div>
                <p className="card-desc">
                  Administra las barras y paquetes que se muestran.
                </p>
                <div className="card-preview-thumb furniture-thumb"></div>
                <button
                  className="btn-edit"
                  onClick={() => setVistaActual("mobiliario")}
                >
                  Editar
                </button>
              </div>

              <div className="section-card">
                <div className="card-header">
                  <span className="card-icon"><MessageCircle /></span>
                  <h3>Momentos</h3>
                </div>
                <p className="card-desc">
                  Edita las imágenes de tus momentos más memorables.
                </p>
                <div className="card-preview-thumb grid-2-thumb"></div>
                <button
                  className="btn-edit"
                  onClick={() => setVistaActual("momentos")}
                >
                  Editar
                </button>
              </div>

              <div className="section-card">
                <div className="card-header">
                  <span className="card-icon"><Mail /></span>
                  <h3>Clientes destacados</h3>
                </div>
                <p className="card-desc">
                  Edita las imágenes de tus clientes destacados.
                </p>
                <div className="card-preview-thumb client-thumb"></div>
                <button
                  className="btn-edit"
                  onClick={() => setVistaActual("clientes")}
                >
                  Editar
                </button>
              </div>

              <div className="section-card contact-card">
                <div className="card-header">
                  <span className="card-icon"><Mail /></span>
                  <h3>Información de contacto</h3>
                </div>
                <p className="card-desc">
                  Edita la información de contacto y redes sociales.
                </p>
                <ul className="contact-list-preview">
                  <li><Phone /> WhatsApp</li>
                  <li><Mail /> Correo electrónico</li>
                  <li><MessageCircle /> Instagram</li>
                  <li><Share2 /> Facebook</li>
                  <li><Globe /> TikTok</li>
                </ul>
                <button
                  className="btn-edit"
                  onClick={() => setVistaActual("contacto")}
                >
                  Editar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VISTA 2: EDITOR DEL BANNER PRINCIPAL */}
        {!loading && vistaActual === "banner" && (
          <div className="banner-editor">
            <header className="content-header">
              <div className="header-title-area">
                <button
                  className="back-arrow"
                  onClick={() => setVistaActual("menu")}
                >
                  ←
                </button>
                <div>
                  <h1>Banner principal</h1>
                  <p className="subtitle">
                    Administra y personaliza el contenido de tu página principal
                  </p>
                </div>
              </div>
              <div className="header-actions">
                <button
                  className="btn-cancel"
                  onClick={() => setVistaActual("menu")}
                >
                  Cancelar
                </button>
                <button className="btn-save" onClick={handleSaveBanner}>
                  Guardar cambios
                </button>
              </div>
            </header>
            

            {message && <p className="status-message">{message}</p>}

            <div
              className="editor-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "2rem",
              }}
            >
              {/* COLUMNA IZQUIERDA */}
              <section className="editor-panel">
                <div className="editor-card">
                  <h3>1. Imagen de fondo</h3>
                  <div className="form-group">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const imageUrl = URL.createObjectURL(file);
                          setBannerData({
                            ...bannerData,
                            bg_image_url: imageUrl,
                            bg_file: file,
                          });
                        }
                      }}
                    />
                  </div>
                </div>

                <div className="editor-card">
                  <h3>2. Contenido del banner</h3>
                  <div className="form-group">
                    <label>Título principal</label>
                    <input
                      type="text"
                      value={bannerData.title || ""}
                      onChange={(e) =>
                        setBannerData({ ...bannerData, title: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>Subtítulo / Descripción</label>
                    <textarea
                      rows="3"
                      value={bannerData.subtitle || ""}
                      onChange={(e) =>
                        setBannerData({
                          ...bannerData,
                          subtitle: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Texto del botón</label>
                      <input
                        type="text"
                        value={bannerData.button_text || ""}
                        onChange={(e) =>
                          setBannerData({
                            ...bannerData,
                            button_text: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="form-group">
                      <label>Link del botón</label>
                      <input
                        type="text"
                        value={bannerData.button_link || ""}
                        onChange={(e) =>
                          setBannerData({
                            ...bannerData,
                            button_link: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                </div>

                <div className="editor-card">
                  <h3>3. Datos (parte inferior)</h3>
                  {bannerData.highlights?.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        marginBottom: "8px",
                      }}
                    >
                      <input
                        type="text"
                        style={{ width: "300px", textAlign: "center" }}
                        value={item.icon || ""}
                        onChange={(e) => {
                          const value = e.target.value;
                          setBannerData((prev) => ({
                            ...prev,
                            highlights: prev.highlights.map((h, i) =>
                              i === idx ? { ...h, icon: value } : h,
                            ),
                          }));
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Título"
                        value={item.title || ""}
                        onChange={(e) => {
                          const value = e.target.value;
                          setBannerData((prev) => ({
                            ...prev,
                            highlights: prev.highlights.map((h, i) =>
                              i === idx ? { ...h, title: value } : h,
                            ),
                          }));
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveHighlight(item.id)}
                        className="btn-icon-delete"
                      >
                        
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleOpenModal}
                    className="btn-secondary-sm"
                  >
                    + Agregar dato
                  </button>
                </div>
              </section>

              {/* COLUMNA DERECHA */}
              <section className="preview-panel">
                <div className="editor-card">
                  <div
                    className="preview-header"
                    style={{
                      width: "400px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <h3>4. Vista previa</h3>
                    <div className="device-toggles">
                      <button
                        type="button"
                        className={`btn-device ${deviceView === "desktop" ? "active" : ""}`}
                        onClick={() => setDeviceView("desktop")}
                        title="Vista de Computadora"
                      >
                        🖥️
                      </button>
                      <button
                        type="button"
                        className={`btn-device ${deviceView === "mobile" ? "active" : ""}`}
                        onClick={() => setDeviceView("mobile")}
                        title="Vista de Celular"
                      >
                        📱
                      </button>
                    </div>
                  </div>

                  <div
                    className="live-preview-container"
                    style={{ display: "flex", justifyContent: "center" }}
                  >
                    <div
                      className="desktop-mockup"
                      style={{
                        backgroundImage: bannerData.bg_image_url
                          ? `url(${bannerData.bg_image_url})`
                          : "none",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        width: deviceView === "mobile" ? "320px" : "500px",
                        height: deviceView === "mobile" ? "568px" : "450px",
                        transition: "width 0.3s ease, height 0.3s ease",
                        borderRadius: deviceView === "mobile" ? "24px" : "8px",
                        border:
                          deviceView === "mobile" ? "8px solid #333" : "none",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        className="mockup-hero"
                        style={{
                          height: "100%",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        <div
                          className="mockup-hero-content"
                          style={{ padding: "20px", width: "100%" }}
                        >
                          <h2 className="mockup-title">
                            {bannerData.title || "Título del Banner"}
                          </h2>
                          <p className="mockup-desc">
                            {bannerData.subtitle || "Subtítulo del banner"}
                          </p>
                          <div className="mockup-buttons">
                            <button
                              className="mockup-btn-primary"
                              type="button"
                            >
                              {bannerData.button_text || "Botón"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="editor-card">
                  <h3>5. Estadísticas (parte inferior)</h3>
                  {bannerData.stats?.map((stat, idx) => (
                    <div
                      key={stat.id || idx}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        marginBottom: "8px",
                      }}
                    >
                      <input
                        type="text"
                        placeholder="Número"
                        style={{ width: "80px" }}
                        value={stat.number}
                        onChange={(e) => {
                          const updated = [...bannerData.stats];
                          updated[idx].number = e.target.value;
                          setBannerData({ ...bannerData, stats: updated });
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Etiqueta"
                        value={stat.label}
                        onChange={(e) => {
                          const updated = [...bannerData.stats];
                          updated[idx].label = e.target.value;
                          setBannerData({ ...bannerData, stats: updated });
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveStat(stat.id)}
                        className="btn-icon-delete"
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddStat}
                    className="btn-secondary-sm"
                  >
                    + Agregar dato
                  </button>
                </div>
              </section>
            </div>
          </div>
        )}

        {/* MODAL / MINI VENTANITA PARA AGREGAR DATO */}
        {isModalOpen && (
          <div
            className="modal-overlay"
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              backgroundColor: "rgba(0,0,0,0.5)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 1000,
            }}
          >
            <div
              className="modal-content"
              style={{
                backgroundColor: "#fff",
                padding: "2rem",
                borderRadius: "16px",
                width: "650px",
                maxWidth: "90%",
                boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "1rem",
                }}
              >
                <h2 style={{ fontSize: "1.25rem", margin: 0 }}>
                  ← Agregar dato
                </h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  style={{
                    background: "none",
                    border: "none",
                    fontSize: "1.2rem",
                    cursor: "pointer",
                  }}
                >
                  ✕
                </button>
              </div>

              <div className="form-group" style={{ marginBottom: "1rem" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "0.5rem",
                    fontWeight: "bold",
                  }}
                >
                  Descripción
                </label>
                <input
                  type="text"
                  placeholder="Ej. CARAJILLOS"
                  value={newHighlight.title}
                  onChange={(e) =>
                    setNewHighlight({ ...newHighlight, title: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid #ccc",
                  }}
                />
              </div>

              <div className="form-group" style={{ marginBottom: "1rem" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "0.5rem",
                    fontWeight: "bold",
                  }}
                >
                  Imagen / logo
                </label>
                <div
                  style={{
                    border: "2px dashed #ccc",
                    borderRadius: "8px",
                    padding: "20px",
                    textAlign: "center",
                    cursor: "pointer",
                    backgroundColor: "#f9f9f9",
                  }}
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        setNewHighlight({
                          ...newHighlight,
                          image_file: file,
                          image_url: URL.createObjectURL(file),
                        });
                      }
                    }}
                    style={{ display: "none" }}
                    id="file-upload-modal"
                  />
                  <label
                    htmlFor="file-upload-modal"
                    style={{ cursor: "pointer", display: "block" }}
                  >
                    📤 Subir imagen
                    <br />
                    <span style={{ fontSize: "0.8rem", color: "#666" }}>
                      PNG, JPG (max. 5MB)
                    </span>
                  </label>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: "1.5rem" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "0.5rem",
                    fontWeight: "bold",
                  }}
                >
                  Vista previa
                </label>
                <div
                  style={{
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                    padding: "10px",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    backgroundColor: "#fff",
                  }}
                >
                  <div style={{ fontSize: "2rem" }}>{newHighlight.icon}</div>
                  <div>
                    <div style={{ fontWeight: "bold", fontSize: "0.9rem" }}>
                      {newHighlight.title || "TÍTULO"}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#666" }}>
                      {newHighlight.subtitle}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={{
                    flex: 1,
                    padding: "12px",
                    borderRadius: "24px",
                    border: "none",
                    backgroundColor: "#ccc",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSaveNewHighlight}
                  style={{
                    flex: 1,
                    padding: "12px",
                    borderRadius: "24px",
                    border: "none",
                    backgroundColor: "#333",
                    color: "#fff",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  Agregar dato
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VISTA 3: INFORMACIÓN DE CONTACTO */}
        {!loading && vistaActual === "contacto" && (
          <div className="banner-editor">
            <header className="content-header">
              <div className="header-title-area">
                <button
                  className="back-arrow"
                  onClick={() => setVistaActual("menu")}
                >
                  ←
                </button>
                <div>
                  <h1>Información de Contacto</h1>
                  <p className="subtitle">
                    Edita las redes sociales y datos de contacto de la landing
                    page
                  </p>
                </div>
              </div>
              <div className="header-actions">
                <button
                  className="btn-cancel"
                  onClick={() => setVistaActual("menu")}
                >
                  Cancelar
                </button>
                <button className="btn-save" onClick={handleSaveContacto}>
                  Guardar cambios
                </button>
              </div>
            </header>

            {message && <p className="status-message">{message}</p>}

            <div
              className="editor-card"
              style={{ maxWidth: "600px", margin: "2rem auto" }}
            >
              <div className="form-group">
                <label>WhatsApp</label>
                <input
                  type="text"
                  value={contacto.whatsapp || ""}
                  onChange={(e) =>
                    setContacto({ ...contacto, whatsapp: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label>Correo Electrónico</label>
                <input
                  type="email"
                  value={contacto.email || ""}
                  onChange={(e) =>
                    setContacto({ ...contacto, email: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label>Instagram URL</label>
                <input
                  type="text"
                  value={contacto.instagram_url || ""}
                  onChange={(e) =>
                    setContacto({ ...contacto, instagram_url: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label>Facebook URL</label>
                <input
                  type="text"
                  value={contacto.facebook_url || ""}
                  onChange={(e) =>
                    setContacto({ ...contacto, facebook_url: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label>TikTok URL</label>
                <input
                  type="text"
                  value={contacto.tiktok_url || ""}
                  onChange={(e) =>
                    setContacto({ ...contacto, tiktok_url: e.target.value })
                  }
                />
              </div>
            </div>
          </div>
        )}

        {/* VISTAS GENÉRICAS PARA MÓDULOS DE COLECCIÓN */}
        {!loading &&
          [
            "modalidades",
            "servicios",
            "mobiliario",
            "momentos",
            "clientes",
          ].includes(vistaActual) && (
            <div className="banner-editor">
              <header className="content-header">
                <div className="header-title-area">
                  <button
                    className="back-arrow"
                    onClick={() => setVistaActual("menu")}
                  >
                    ←
                  </button>
                  <div>
                    <h1 style={{ textTransform: "capitalize" }}>
                      {vistaActual}
                    </h1>
                    <p className="subtitle">
                      Gestión de la lista de {vistaActual}
                    </p>
                  </div>
                </div>
                <button className="btn-save">+ Agregar nuevo</button>
              </header>

              <div className="editor-card">
                {getColeccionActual().length === 0 ? (
                  <p>No hay elementos registrados en {vistaActual}.</p>
                ) : (
                  <ul className="collection-list">
                    {getColeccionActual().map((item, index) => (
                      <li key={item.id || index} className="collection-item">
                        <span>
                          {item.title ||
                            item.nombre ||
                            item.name ||
                            `Elemento ${index + 1}`}
                        </span>
                        <div className="item-actions">
                          <button className="btn-edit-sm">Editar</button>
                          <button className="btn-delete-sm">Eliminar</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
      </main>
    </div>
  );
}
