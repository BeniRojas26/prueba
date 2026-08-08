import React, { useState, useRef, useEffect } from "react";
import "./MomentosEditor.css";
import { Trash2, Upload, ArrowLeft } from "lucide-react";
import api from "../../../../api/axios.js";

export default function MomentosEditor({
  onBack,
  momentosData = [],
  onSave
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [nuevaImagen, setNuevaImagen] = useState("");

  useEffect(() => {
    fetchMomentos();
  }, []);

  const fetchMomentos = async () => {
    try {
      setLoading(true);
      const response = await api.get("/api/landing/momentos");
      const data = Array.isArray(response?.data) ? response.data : [];
      setItems(data);
    } catch (error) {
      console.error("Error al cargar momentos:", error);
      setMessage("No se pudieron cargar los momentos.");
    } finally {
      setLoading(false);
    }
  };

  // Referencias para carga de archivos
  const fileInputRef = useRef(null);
  const editFileInputRef = useRef({});

  // Subida de imagen local (base64 para vista previa)
  const handleImageUpload = (e, callback) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        callback(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCambiarImagen = async (id, nuevaUrl) => {
    try {
      await api.put(`/api/landing/momentos/${id}`, {
        imagen: nuevaUrl,
      });

      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, imagen: nuevaUrl } : item
        )
      );

      setMessage("Imagen actualizada correctamente.");
    } catch (error) {
      console.error("Error al actualizar imagen:", error);
      setMessage("No se pudo actualizar la imagen.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/landing/momentos/${id}`);
      setItems((prev) => prev.filter((item) => item.id !== id));
      setMessage("Momento eliminado.");
    } catch (error) {
      console.error("Error al eliminar momento:", error);
      setMessage("No se pudo eliminar el momento.");
    }
  };

  const handleAgregarNuevo = async () => {
    if (!nuevaImagen) return;
    try {
      const response = await api.post("/api/landing/momentos", {
        titulo: `Momento #${items.length + 1}`,
        imagen: nuevaImagen,
      });
      const created = response?.data?.data ?? response?.data ?? null;
      if (created) {
        setItems((prev) => [created, ...prev]);
      }
      setNuevaImagen("");
      setModalAbierto(false);
      setMessage("Momento creado.");
    } catch (error) {
      console.error("Error al crear momento:", error);
      setMessage("No se pudo crear el momento.");
    }
  };

  const handleGuardarCambios = async () => {
    try {
      setLoading(true);

      await Promise.all(
        items.map((item) =>
          api.put(`/api/landing/momentos/${item.id}`, {
            titulo: item.titulo || null,
            imagen: item.imagen || null,
          })
        )
      );

      setMessage("Cambios guardados correctamente.");
    } catch (error) {
      console.error("Error al guardar cambios:", error);
      setMessage("No se pudieron guardar los cambios.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="momentos-editor-container">
      {/* HEADER DE NAVEGACIÓN */}
      <header className="editor-header">
        <div className="header-left">
          <button className="btn-back" onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1>Momentos que hemos creado</h1>
            <p className="subtitle">Edita las imágenes de tus momentos más memorables.</p>
          </div>
        </div>

        <div className="header-actions">
          <button className="btn-cancel" onClick={onBack}>
            Cancelar
          </button>
          <button
            className="btn-save-main"
            onClick={handleGuardarCambios}
            disabled={loading}
          >
            {loading ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </header>

      {message && <div className="success-banner-msg">{message}</div>}

      {/* CONTENEDOR EN TARJETA BLANCA PARA EL GRID DE FOTOS */}
      <div className="momentos-card-wrapper">
        <div className="momentos-grid">
          {loading ? (
            <div className="empty-state-card">Cargando momentos...</div>
          ) : items.length === 0 ? (
            <div className="empty-state-card">No hay momentos registrados.</div>
          ) : items.map((item) => (
            <div key={item.id} className="momento-item">
              <div
                className="momento-img-preview"
                style={{ backgroundImage: `url(${item.imagen})` }}
              ></div>

              {/* INPUT OCULTO PARA REEMPLAZAR FOTO */}
              <input
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                ref={(el) => (editFileInputRef.current[item.id] = el)}
                onChange={(e) =>
                  handleImageUpload(e, (url) => handleCambiarImagen(item.id, url))
                }
              />

              <div className="momento-actions">
                <button
                  className="btn-change-img"
                  onClick={() => editFileInputRef.current[item.id]?.click()}
                >
                  Cambiar Imagen
                </button>
                <button
                  className="btn-delete-item"
                  onClick={() => handleDelete(item.id)}
                  title="Eliminar foto"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BOTÓN INFERIOR PARA AGREGAR IMAGEN */}
      <div className="add-button-container">
        <button className="btn-add-momento" onClick={() => setModalAbierto(true)}>
          + Agregar Imagen
        </button>
      </div>

      {/* MODAL PARA AGREGAR NUEVA IMAGEN */}
      {modalAbierto && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>← Agregar imagen</h2>
            </div>

            <div className="modal-body">
              {/* INPUT OCULTO PARA CARGAR ARCHIVO */}
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={(e) => handleImageUpload(e, (url) => setNuevaImagen(url))}
              />

              <div className="upload-section">
                <div
                  className="upload-box"
                  onClick={() => fileInputRef.current && fileInputRef.current.click()}
                >
                  <Upload size={24} color="#64748b" />
                  <span>Subir imagen</span>
                  <small>png, jpg (max 5MB)</small>
                </div>

                <div className="upload-preview-box">
                  <span className="preview-label">Vista previa</span>
                  <div
                    className="modal-preview-img"
                    style={{
                      backgroundImage: nuevaImagen ? `url(${nuevaImagen})` : "none",
                      backgroundColor: nuevaImagen ? "transparent" : "#f1f5f9",
                    }}
                  >
                    {!nuevaImagen && <span className="no-img-text">Sin imagen</span>}
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="btn-modal-cancel"
                onClick={() => {
                  setModalAbierto(false);
                  setNuevaImagen("");
                }}
              >
                Cancelar
              </button>

              <button className="btn-modal-submit" onClick={handleAgregarNuevo}>
                Agregar imagen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}