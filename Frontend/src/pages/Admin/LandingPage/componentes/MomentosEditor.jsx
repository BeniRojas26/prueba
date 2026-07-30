import React, { useState, useRef } from "react";
import "./MomentosEditor.css";
import { Trash2, Upload, ArrowLeft } from "lucide-react";

export default function MomentosEditor({ onBack, momentosData = [], onSave }) {
  const [items, setItems] = useState(
    momentosData.length > 0
      ? momentosData
      : [
          {
            id: 1,
            imagen: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=600&auto=format&fit=crop",
            titulo: "Boda en Jardín",
          },
          {
            id: 2,
            imagen: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=600&auto=format&fit=crop",
            titulo: "Fiesta Privada",
          },
          {
            id: 3,
            imagen: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?q=80&w=600&auto=format&fit=crop",
            titulo: "Coctelería Empresarial",
          },
          {
            id: 4,
            imagen: "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?q=80&w=600&auto=format&fit=crop",
            titulo: "Celebración de Aniversario",
          },
        ]
  );

  const [modalAbierto, setModalAbierto] = useState(false);
  const [nuevaImagen, setNuevaImagen] = useState("");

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

  const handleCambiarImagen = (id, nuevaUrl) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, imagen: nuevaUrl } : item))
    );
  };

  const handleDelete = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAgregarNuevo = () => {
    if (!nuevaImagen) return;
    const nuevo = {
      id: Date.now(),
      imagen: nuevaImagen,
      titulo: `Momento #${items.length + 1}`,
    };
    setItems([...items, nuevo]);
    setNuevaImagen("");
    setModalAbierto(false);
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
          <button className="btn-save-main" onClick={() => onSave && onSave(items)}>
            Guardar cambios
          </button>
        </div>
      </header>

      {/* CONTENEDOR EN TARJETA BLANCA PARA EL GRID DE FOTOS */}
      <div className="momentos-card-wrapper">
        <div className="momentos-grid">
          {items.map((item) => (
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