import React, { useState, useRef } from "react";
import "./ClientesEditor.css";
import { Trash2, Upload, ArrowLeft, Image as ImageIcon } from "lucide-react";

export default function ClientesDestacadosEditor({ onBack, clientesData = [], onSave }) {
  const [items, setItems] = useState(
    clientesData.length > 0
      ? clientesData
      : [
          {
            id: 1,
            titulo: "BMW",
            imagen: "https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=600&auto=format&fit=crop",
          },
          {
            id: 2,
            titulo: "DOLCE & GABBANA",
            imagen: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=600&auto=format&fit=crop",
          },
          {
            id: 3,
            titulo: "MONT BLANC",
            imagen: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=600&auto=format&fit=crop",
          },
          {
            id: 4,
            titulo: "TOYOTA",
            imagen: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?q=80&w=600&auto=format&fit=crop",
          },
        ]
  );

  const [modalAbierto, setModalAbierto] = useState(false);
  const [nuevoCliente, setNuevoCliente] = useState({
    titulo: "",
    imagen: "",
  });

  // Referencias para cargar archivos
  const fileInputRef = useRef(null);
  const editFileInputRef = useRef({});

  // Manejo de carga de imágenes a Base64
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

  const handleTituloChange = (id, valor) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, titulo: valor } : item))
    );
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
    if (!nuevoCliente.titulo) return;
    const nuevo = {
      id: Date.now(),
      titulo: nuevoCliente.titulo.toUpperCase(),
      imagen:
        nuevoCliente.imagen ||
        "https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=600&auto=format&fit=crop",
    };
    setItems([...items, nuevo]);
    setNuevoCliente({ titulo: "", imagen: "" });
    setModalAbierto(false);
  };

  return (
    <div className="clientes-editor-container">
      {/* HEADER DE NAVEGACIÓN */}
      <header className="editor-header">
        <div className="header-left">
          <button className="btn-back" onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1>Clientes destacados</h1>
            <p className="subtitle">Edita las fotos de tus clientes destacados.</p>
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

      {/* CONTENEDOR TIPO TABLA / LISTA */}
      <div className="clientes-card-wrapper">
        <div className="clientes-table-header">
          <span className="col-img">Imagen</span>
          <span className="col-title">Título</span>
          <span className="col-actions">Acciones</span>
        </div>

        <div className="clientes-list">
          {items.map((item) => (
            <div key={item.id} className="cliente-row">
              {/* IMAGEN DEL CLIENTE */}
              <div className="col-img">
                <div
                  className="cliente-img-thumb"
                  style={{ backgroundImage: `url(${item.imagen})` }}
                ></div>
              </div>

              {/* TÍTULO EDITABLE */}
              <div className="col-title">
                <input
                  type="text"
                  className="input-cliente-title"
                  value={item.titulo}
                  onChange={(e) => handleTituloChange(item.id, e.target.value)}
                  placeholder="Nombre del cliente"
                />
              </div>

              {/* INPUT OCULTO PARA CAMBIAR FOTO */}
              <input
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                ref={(el) => (editFileInputRef.current[item.id] = el)}
                onChange={(e) =>
                  handleImageUpload(e, (url) => handleCambiarImagen(item.id, url))
                }
              />

              {/* ACCIONES DE LA FILA */}
              <div className="col-actions">
                <button
                  className="btn-action-icon"
                  onClick={() => handleDelete(item.id)}
                  title="Eliminar cliente"
                >
                  <Trash2 size={18} />
                </button>
                <button
                  className="btn-action-icon"
                  onClick={() => editFileInputRef.current[item.id]?.click()}
                  title="Cambiar imagen"
                >
                  <ImageIcon size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BOTÓN INFERIOR DE AGREGAR */}
      <div className="add-button-container">
        <button className="btn-add-cliente" onClick={() => setModalAbierto(true)}>
          + Agregar cliente
        </button>
      </div>

      {/* MODAL AGREGAR CLIENTE DESTACADO */}
      {modalAbierto && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>← Agregar cliente destacado</h2>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>Título:</label>
                <input
                  type="text"
                  placeholder="Ej. DOLCE & GABBANA"
                  value={nuevoCliente.titulo}
                  onChange={(e) =>
                    setNuevoCliente({ ...nuevoCliente, titulo: e.target.value })
                  }
                />
              </div>

              {/* INPUT OCULTO PARA ARCHIVO */}
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={(e) =>
                  handleImageUpload(e, (url) =>
                    setNuevoCliente((prev) => ({ ...prev, imagen: url }))
                  )
                }
              />

              <div className="upload-section">
                <div
                  className="upload-box"
                  onClick={() => fileInputRef.current && fileInputRef.current.click()}
                >
                  <Upload size={22} color="#64748b" />
                  <span>Subir imagen</span>
                  <small>png, jpg (max 5MB)</small>
                </div>

                <div className="upload-preview-box">
                  <span className="preview-label">Vista previa</span>
                  <div
                    className="modal-preview-img"
                    style={{
                      backgroundImage: nuevoCliente.imagen
                        ? `url(${nuevoCliente.imagen})`
                        : "none",
                      backgroundColor: nuevoCliente.imagen ? "transparent" : "#f1f5f9",
                    }}
                  >
                    {!nuevoCliente.imagen && (
                      <span className="no-img-text">Sin imagen</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="btn-modal-cancel"
                onClick={() => {
                  setModalAbierto(false);
                  setNuevoCliente({ titulo: "", imagen: "" });
                }}
              >
                Cancelar
              </button>

              <button className="btn-modal-submit" onClick={handleAgregarNuevo}>
                Agregar cliente
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}