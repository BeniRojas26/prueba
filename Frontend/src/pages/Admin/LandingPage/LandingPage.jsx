import React, { useState, useEffect } from "react";
import "../LandingPage/LandingPage.css";
import Siderbar from "../../../components/Sidebar/Sidebar.jsx";
import BannerEditor from "./componentes/BannerEditor.jsx";
import ModalidadesEditor from "./componentes/ModalidadesEditor.jsx";
import ServiciosEditor from "./componentes/ServiciosEditor.jsx";

import { 
  Wine, 
  GlassWater, 
  Home, 
  Building2, 
  Mail, 
  Phone, 
  MessageCircle, 
  Share2, 
  Globe 
} from "lucide-react";

const API_BASE_URL = "http://localhost:4000/api";

export default function LandingPage() {
  const [activarMenu, setActivarMenu] = useState("landing");
  const [vistaActual, setVistaActual] = useState("menu");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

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
        resModalidades,
        resServicios,
        resMobiliario,
        resMomentos,
        resClientes,
        resContacto,
      ] = await Promise.all([
        fetch(`${API_BASE_URL}/modalidades`),
        fetch(`${API_BASE_URL}/servicios`),
        fetch(`${API_BASE_URL}/mobiliario`),
        fetch(`${API_BASE_URL}/momentos`),
        fetch(`${API_BASE_URL}/clientes`),
        fetch(`${API_BASE_URL}/contact`),
      ]);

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

       {/* VISTA BANNER PRINCIPAL */}
        {!loading && vistaActual === "banner" && (
          <BannerEditor 
            onBack={() => setVistaActual("menu")} 
            apiBaseUrl={API_BASE_URL} 
          />
        )}

        {/* VISTA MODALIDADES (Ahora renderiza tu componente completo) */}
        {!loading && vistaActual === "modalidades" && (
          <ModalidadesEditor 
            onVolver={() => setVistaActual("menu")} 
            apiBaseUrl={API_BASE_URL} 
          />
        )}

        {/* VISTAS GENÉRICAS RESTANTES (Ya sin "modalidades") */}
        {!loading &&
          [
            "servicios",
            "mobiliario",
            "momentos",
            "clientes",
            "contacto"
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