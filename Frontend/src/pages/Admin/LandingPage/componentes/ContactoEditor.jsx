import { useState, useEffect } from "react";
import "./ContactoEditor.css";
import {
  ArrowLeft,
  MessageCircle,
  Mail,
  Clock,
  MapPin,
} from "lucide-react";
import api from "../../../../api/axios.js";

export default function ContactoEditor({ onBack, contactoData, onSave, apiBaseUrl = "/api" }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [formData, setFormData] = useState(
    contactoData || {
      whatsapp: "",
      email: "",
      ciudad: "",
      horario: "",
      instagram: "",
      facebook: "",
      tiktok: "",
      xTwitter: "",
      textoFooter: "",
    },
  );

  useEffect(() => {
    fetchContacto();
  }, []);

  const fetchContacto = async () => {
    try {
      setLoading(true);
      const response = await api.get(`${apiBaseUrl}/landing/contact`);
      const data = response?.data ?? {};
      setFormData({
        whatsapp: data.whatsapp || "",
        email: data.email || "",
        ciudad: data.ciudad || "",
        horario: data.schedule || data.horario || "",
        instagram: data.instagram_url || "",
        facebook: data.facebook_url || "",
        tiktok: data.tiktok_url || "",
        xTwitter: data.xTwitter || "",
        textoFooter: data.textoFooter || "",
      });
    } catch (error) {
      console.error("Error al cargar contacto:", error);
      setMessage("No se pudo cargar la información de contacto.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      const payload = {
        whatsapp: formData.whatsapp,
        email: formData.email,
        instagram_url: formData.instagram,
        facebook_url: formData.facebook,
        tiktok_url: formData.tiktok,
        schedule: formData.horario,
      };
      const response = await api.put(`${apiBaseUrl}/landing/contact`, payload);
      setMessage("Información de contacto guardada.");
      if (onSave) onSave(response?.data?.data ?? payload);
    } catch (error) {
      console.error("Error al guardar contacto:", error);
      setMessage("No se pudo guardar la información de contacto.");
    }
  };

  return (
    <div className="contacto-editor-container">
      {/* HEADER DE NAVEGACIÓN */}
      <header className="editor-header">
        <div className="header-left">
          <button className="btn-back" onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1>Información de contacto</h1>
            <p className="subtitle">
              Edita la información de contacto y redes sociales.
            </p>
          </div>
        </div>

        <div className="header-actions">
          <button className="btn-cancel" onClick={onBack}>
            Cancelar
          </button>
          <button
            className="btn-save-main"
            onClick={handleSave}
          >
            Guardar cambios
          </button>
        </div>
      </header>

      {message && <div className="success-banner-msg">{message}</div>}
      {loading && <div className="empty-state-card">Cargando información...</div>}

      {/* GRID DE CAMPOS (2 COLUMNAS) */}
      <div className="contacto-grid">
        {/* BLOQUE IZQUIERDO: INFORMACIÓN DE CONTACTO */}
        <div className="contacto-card">
          <h2>Información de contacto</h2>

          <div className="form-group">
            <label>WhatsApp:</label>
            <input
              type="text"
              value={formData.whatsapp}
              onChange={(e) => handleChange("whatsapp", e.target.value)}
              placeholder="+52 222 000 0000"
            />
          </div>

          <div className="form-group">
            <label>Correo electrónico:</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="contacto@barfest.com"
            />
          </div>

          <div className="form-group">
            <label>Ciudad:</label>
            <input
              type="text"
              value={formData.ciudad}
              onChange={(e) => handleChange("ciudad", e.target.value)}
              placeholder="Ej. Puebla"
            />
          </div>

          <div className="form-group">
            <label>Horario:</label>
            <input
              type="text"
              value={formData.horario}
              onChange={(e) => handleChange("horario", e.target.value)}
              placeholder="Ej. Lunes a Domingo 10:00 AM-10:00 PM"
            />
          </div>
        </div>

        {/* BLOQUE DERECHO: REDES SOCIALES Y TEXTO FOOTER */}
        <div className="contacto-card">
          <h2>Redes sociales</h2>

          <div className="social-input-group">
            <div className="social-icon-box">
              <Instagram size={18} />
            </div>
            <input
              type="text"
              value={formData.instagram}
              onChange={(e) => handleChange("instagram", e.target.value)}
              placeholder="https://www.instagram.com/..."
            />
          </div>

          <div className="social-input-group">
            <div className="social-icon-box">
              <Facebook size={18} />
            </div>
            <input
              type="text"
              value={formData.facebook}
              onChange={(e) => handleChange("facebook", e.target.value)}
              placeholder="https://www.facebook.com/..."
            />
          </div>

          <div className="social-input-group">
            <div className="social-icon-box">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 3 15.68 6.34 6.34 0 0 0 9.34 22a6.34 6.34 0 0 0 6.34-6.32V9.6a8.16 8.16 0 0 0 4.91 1.62V7.78a4.85 4.85 0 0 1-1-.09z" />
              </svg>
            </div>
            <input
              type="text"
              value={formData.tiktok}
              onChange={(e) => handleChange("tiktok", e.target.value)}
              placeholder="https://www.tiktok.com/..."
            />
          </div>

          <div className="social-input-group">
            <div className="social-icon-box">
              <Twitter size={18} />
            </div>
            <input
              type="text"
              value={formData.xTwitter}
              onChange={(e) => handleChange("xTwitter", e.target.value)}
              placeholder="https://x.com/..."
            />
          </div>

          <h2 className="section-subtitle">Texto descriptivo del footer</h2>
          <div className="form-group">
            <textarea
              rows="3"
              value={formData.textoFooter}
              onChange={(e) => handleChange("textoFooter", e.target.value)}
              placeholder="Ingresa la descripción que aparecerá en el pie de página..."
            />
          </div>
        </div>
      </div>

      {/* BLOQUE INFERIOR: VISTA PREVIA EN VIVO */}
      <div className="preview-card-wrapper">
        <h2>Vista previa</h2>

        <div className="footer-preview-dark">
          <div className="footer-preview-content">
            {/* COLUMNA 1: BRANDING Y DESCRIPCIÓN */}
            <div className="fp-col main-brand">
              <h3 className="fp-logo">BARFEST</h3>
              <p className="fp-desc">
                "
                {formData.textoFooter ||
                  "Tu descripción personalizada para el footer..."}
                "
              </p>
              <button className="fp-btn-cotizar">COTIZA TU EVENTO</button>
            </div>

            {/* COLUMNA 2: NAVEGACIÓN */}
            <div className="fp-col links-col">
              <ul>
                <li>INICIO</li>
                <li>CALIDADES</li>
                <li>MODALIDADES</li>
                <li>CÓCTELES</li>
                <li>MOBILIARIO</li>
                <li>EVENTOS</li>
                <li>CONTACTO</li>
              </ul>
            </div>

            {/* COLUMNA 3: SERVICIOS */}
            <div className="fp-col links-col">
              <ul>
                <li>Coctelería Premium</li>
                <li>Barras móviles</li>
                <li>Bartenders</li>
                <li>Cócteles Signature</li>
                <li>Eventos privados</li>
                <li>Eventos corporativos</li>
                <li>Personalización</li>
              </ul>
            </div>

            {/* COLUMNA 4: CONTACTO Y REDES */}
            <div className="fp-col contact-col">
              <ul>
                {formData.whatsapp && (
                  <li>
                    <a href={`https://wa.me/${formData.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">
                      <MessageCircle size={14} /> {formData.whatsapp}
                    </a>
                  </li>
                )}
                {formData.email && (
                  <li>
                    <a href={`mailto:${formData.email}`}>
                      <Mail size={14} /> {formData.email}
                    </a>
                  </li>
                )}
                {formData.instagram && (
                  <li>
                    <a href={formData.instagram} target="_blank" rel="noopener noreferrer">
                      <Instagram size={14} /> Instagram
                    </a>
                  </li>
                )}
                {formData.facebook && (
                  <li>
                    <a href={formData.facebook} target="_blank" rel="noopener noreferrer">
                      <Facebook size={14} /> Facebook
                    </a>
                  </li>
                )}
                {formData.tiktok && (
                  <li>
                    <a href={formData.tiktok} target="_blank" rel="noopener noreferrer">
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 3 15.68 6.34 6.34 0 0 0 9.34 22a6.34 6.34 0 0 0 6.34-6.32V9.6a8.16 8.16 0 0 0 4.91 1.62V7.78a4.85 4.85 0 0 1-1-.09z" />
                      </svg>{" "}
                      TikTok
                    </a>
                  </li>
                )}
                {formData.xTwitter && (
                  <li>
                    <a href={formData.xTwitter} target="_blank" rel="noopener noreferrer">
                      <Twitter size={14} /> X / Twitter
                    </a>
                  </li>
                )}
              </ul>

              <div className="fp-schedule-box">
                <Clock size={13} />
                <span>{formData.horario || "Horario de atención..."}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}