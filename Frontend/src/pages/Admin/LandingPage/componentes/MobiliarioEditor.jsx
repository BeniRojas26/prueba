import React, { useState, useRef } from "react";
import "./MobiliarioEditor.css";
import { Trash2, Upload, ArrowLeft } from "lucide-react";

export default function MobiliarioEditor({ onBack, mobiliariosData = [], onSave }) {
  const [items, setItems] = useState(
    mobiliariosData.length > 0
      ? mobiliariosData
      : [
          {
            id: 1,
            nombre: "Barra Oasis",
            disponibilidad: "SUJETO A DISPONIBILIDAD",
            descripcion:
              "Elegante barra modular de diseño vanguardista, ideal para elevar la experiencia de tu evento con estilo y funcionalidad.",
            idealPara: "100 personas",
            precioExtra: "$800",
            imagen: "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?q=80&w=600&auto=format&fit=crop",
          },
          {
            id: 2,
            nombre: 'BARRA "WHITE MOMENT"',
            disponibilidad: "SUJETO A DISPONIBILIDAD",
            descripcion:
              "Majestuosa estación de coctelería en un pulcro acabado blanco de alta gama, perfecta para añadir máxima distinción, luminosidad y elegancia.",
            idealPara: "100 personas",
            precioExtra: "$0",
            imagen: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=600&auto=format&fit=crop",
          },
        ]
  );

  const [modalAbierto, setModalAbierto] = useState(false);
  const [nuevoMobiliario, setNuevoMobiliario] = useState({
    nombre: "",
    disponibilidad: "SUJETO A DISPONIBILIDAD",
    descripcion: "",
    idealPara: "",
    precioExtra: "",
    imagen: "",
  });

  // Referencias para cargar archivos
  const fileInputRef = useRef(null);
  const editFileInputRef = useRef({});

  // Manejador para subir imagen local
  const handleImageUpload = (e, callback) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        callback(reader.result); // Convierte a URL en Base64 para vista previa
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (id, field, value) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleDelete = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAgregarNuevo = () => {
    if (!nuevoMobiliario.nombre) return;
    const nuevo = {
      ...nuevoMobiliario,
      id: Date.now(),
      imagen:
        nuevoMobiliario.imagen ||
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=600&auto=format&fit=crop",
    };
    setItems([...items, nuevo]);
    setNuevoMobiliario({
      nombre: "",
      disponibilidad: "SUJETO A DISPONIBILIDAD",
      descripcion: "",
      idealPara: "",
      precioExtra: "",
      imagen: "",
    });
    setModalAbierto(false);
  };

  return (
    <div className="mobiliario-editor-container">
      {/* HEADER DE NAVEGACIÓN */}
      <header className="editor-header">
        <div className="header-left">
          <button className="btn-back" onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1>Catálogo de mobiliario</h1>
            <p className="subtitle">Administra las barras y paquetes que se muestran.</p>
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

      {/* GRID DE MOBILIARIO */}
      <div className="mobiliario-grid">
        {items.map((item) => (
          <div key={item.id} className="mobiliario-card">
            <div
              className="card-image-preview"
              style={{ backgroundImage: `url(${item.imagen})` }}
            ></div>

            <div className="card-form">
              <div className="form-group">
                <label>Nombre:</label>
                <input
                  type="text"
                  value={item.nombre}
                  onChange={(e) => handleChange(item.id, "nombre", e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Disponibilidad:</label>
                <select
                  value={item.disponibilidad}
                  onChange={(e) => handleChange(item.id, "disponibilidad", e.target.value)}
                >
                  <option value="SUJETO A DISPONIBILIDAD">SUJETO A DISPONIBILIDAD</option>
                  <option value="DISPONIBLE">DISPONIBLE</option>
                  <option value="AGOTADO">AGOTADO</option>
                </select>
              </div>

              <div className="form-group">
                <label>Descripción:</label>
                <textarea
                  rows="3"
                  value={item.descripcion}
                  onChange={(e) => handleChange(item.id, "descripcion", e.target.value)}
                />
              </div>

              <div className="form-row">
                <div className="form-group half">
                  <label>Ideal para:</label>
                  <input
                    type="text"
                    value={item.idealPara}
                    onChange={(e) => handleChange(item.id, "idealPara", e.target.value)}
                  />
                </div>

                <div className="form-group half">
                  <label>Precio extra</label>
                  <input
                    type="text"
                    value={item.precioExtra}
                    onChange={(e) => handleChange(item.id, "precioExtra", e.target.value)}
                  />
                </div>
              </div>

              {/* CAMBIAR IMAGEN DE TARJETA EXISTENTE */}
              <input
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                ref={(el) => (editFileInputRef.current[item.id] = el)}
                onChange={(e) =>
                  handleImageUpload(e, (url) => handleChange(item.id, "imagen", url))
                }
              />

              <div className="card-actions">
                <button
                  className="btn-change-img"
                  onClick={() => editFileInputRef.current[item.id]?.click()}
                >
                  Cambiar Imagen
                </button>
                <button className="btn-delete-item" onClick={() => handleDelete(item.id)}>
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* BOTÓN PARA ABRIR MODAL AGREGAR */}
      <div className="add-button-container">
        <button className="btn-add-mobiliario" onClick={() => setModalAbierto(true)}>
          + Agregar mobiliario
        </button>
      </div>

      {/* MODAL DE AGREGAR NUEVO MOBILIARIO */}
      {modalAbierto && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>← Agregar mobiliario</h2>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>Nombre:</label>
                <input
                  type="text"
                  placeholder="Ej. Barra Oasis"
                  value={nuevoMobiliario.nombre}
                  onChange={(e) =>
                    setNuevoMobiliario({ ...nuevoMobiliario, nombre: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label>Disponibilidad:</label>
                <select
                  value={nuevoMobiliario.disponibilidad}
                  onChange={(e) =>
                    setNuevoMobiliario({ ...nuevoMobiliario, disponibilidad: e.target.value })
                  }
                >
                  <option value="SUJETO A DISPONIBILIDAD">SUJETO A DISPONIBILIDAD</option>
                  <option value="DISPONIBLE">DISPONIBLE</option>
                  <option value="AGOTADO">AGOTADO</option>
                </select>
              </div>

              <div className="form-group">
                <label>Descripción:</label>
                <textarea
                  rows="2"
                  placeholder="Elegante barra modular..."
                  value={nuevoMobiliario.descripcion}
                  onChange={(e) =>
                    setNuevoMobiliario({ ...nuevoMobiliario, descripcion: e.target.value })
                  }
                />
              </div>

              <div className="form-row">
                <div className="form-group half">
                  <label>Ideal para:</label>
                  <input
                    type="text"
                    placeholder="Ej. 100 personas"
                    value={nuevoMobiliario.idealPara}
                    onChange={(e) =>
                      setNuevoMobiliario({ ...nuevoMobiliario, idealPara: e.target.value })
                    }
                  />
                </div>

                <div className="form-group half">
                  <label>Precio extra</label>
                  <input
                    type="text"
                    placeholder="Ej. $800"
                    value={nuevoMobiliario.precioExtra}
                    onChange={(e) =>
                      setNuevoMobiliario({ ...nuevoMobiliario, precioExtra: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* INPUT OCULTO PARA SUBIR IMAGEN */}
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={(e) =>
                  handleImageUpload(e, (url) =>
                    setNuevoMobiliario((prev) => ({ ...prev, imagen: url }))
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
                      backgroundImage: nuevoMobiliario.imagen
                        ? `url(${nuevoMobiliario.imagen})`
                        : "none",
                      backgroundColor: nuevoMobiliario.imagen ? "transparent" : "#f1f5f9",
                    }}
                  >
                    {!nuevoMobiliario.imagen && (
                      <span className="no-img-text">Sin imagen</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-modal-cancel" onClick={() => setModalAbierto(false)}>
                Cancelar
              </button>

              <button className="btn-modal-submit" onClick={handleAgregarNuevo}>
                Agregar mobiliario
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}