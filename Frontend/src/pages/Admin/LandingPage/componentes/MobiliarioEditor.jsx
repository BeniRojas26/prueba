import React, { useState } from "react";
import "./MobiliarioEditor.css";
import { ArrowLeft, Trash2, Edit3, UploadCloud, X } from "lucide-react";

export default function MobiliarioEditor({ onBack }) {
  const [items, setItems] = useState([
    {
      id: 1,
      title: "Cóctel de bienvenida",
      description:
        "Sorprende a tus invitados desde su llegada con un exclusivo cóctel de bienvenida elaborado por nuestros bartenders.",
      image: "https://via.placeholder.com/150",
    },
    {
      id: 2,
      title: "Coctelería 4 hrs ilimitadas",
      description:
        "Disfruta de cuatro horas de servicio continuo con una amplia variedad de cócteles preparados al momento.",
      image: "https://via.placeholder.com/150",
    },
    {
      id: 3,
      title: "Coctelería 6 hrs ilimitadas",
      description:
        "Mantén el ambiente de tu evento con 6 horas de servicio de coctelería ilimitada y una amplia selección de deliciosos cócteles.",
      image: "https://via.placeholder.com/150",
    },
    {
      id: 4,
      title: "Puedes personalizar tu servicio",
      description:
        "Diseñamos un servicio personalizado para que tu evento sea exactamente como lo imaginas, combinando calidad, atención y detalles únicos.",
      image: "https://via.placeholder.com/150",
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    imagePreview: null,
  });

  const handleOpenModal = () => {
    setFormData({ title: "", description: "", imagePreview: null });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({
        ...formData,
        imagePreview: URL.createObjectURL(file),
      });
    }
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!formData.title) return;

    const newItem = {
      id: Date.now(),
      title: formData.title,
      description: formData.description,
      image: formData.imagePreview || "https://via.placeholder.com/150",
    };

    setItems([...items, newItem]);
    handleCloseModal();
  };

  const handleDeleteItem = (id) => {
    setItems(items.filter((item) => item.id !== id));
  };

  return (
    <div className="editor-view-container">
      {/* HEADER PRINCIPAL */}
      <header className="editor-top-bar">
        <div className="title-area">
          <button className="btn-back" onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
          <h2>Mobiliario para Eventos</h2>
        </div>
        <div className="action-buttons">
          <button className="btn-cancel" onClick={onBack}>
            Cancelar
          </button>
          <button className="btn-save">Guardar cambios</button>
        </div>
      </header>

      <p className="editor-subtitle">
        Administra el mobiliario que ofreces para tus eventos.
      </p>

      {/* CONTENEDOR TIPO TABLA */}
      <div className="editor-table-card">
        <div className="table-header">
          <span className="col-img">Imagen</span>
          <span className="col-title">Título</span>
          <span className="col-desc">Descripción</span>
          <span className="col-actions">Acciones</span>
        </div>

        <div className="table-body">
          {items.map((item) => (
            <div className="table-row" key={item.id}>
              <div className="col-img">
                <img src={item.image} alt={item.title} className="row-thumb" />
              </div>
              <div className="col-title">
                <h4>{item.title}</h4>
              </div>
              <div className="col-desc">
                <p>{item.description}</p>
              </div>
              <div className="col-actions">
                <button
                  className="btn-action delete"
                  onClick={() => handleDeleteItem(item.id)}
                  title="Eliminar"
                >
                  <Trash2 size={18} />
                </button>
                <button className="btn-action edit" title="Editar">
                  <Edit3 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BOTÓN INFERIOR AGREGAR */}
      <div className="editor-bottom-bar">
        <button className="btn-add-item" onClick={handleOpenModal}>
          + Agregar mobiliario
        </button>
      </div>

      {/* MODAL PARA AGREGAR / EDITAR */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="modal-header">
              <div className="modal-title">
                <ArrowLeft size={18} />
                <h3>Agregar mobiliario</h3>
              </div>
              <button className="btn-close-modal" onClick={handleCloseModal}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddItem} className="modal-form">
              <div className="form-group">
                <label>Título</label>
                <input
                  type="text"
                  placeholder="Ej. Barra de madera rústica"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Descripción</label>
                <textarea
                  placeholder="Ej. Elegante barra de madera para servicio de coctelería..."
                  rows="3"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </div>

              <div className="form-row-grid">
                <div className="form-group">
                  <label>Imagen</label>
                  <label className="upload-box">
                    <UploadCloud size={24} />
                    <span>Subir imagen</span>
                    <small>png, jpg (max. 5mb)</small>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      hidden
                    />
                  </label>
                </div>

                <div className="form-group">
                  <label>Vista previa</label>
                  <div className="preview-box">
                    {formData.imagePreview ? (
                      <img src={formData.imagePreview} alt="Preview" />
                    ) : (
                      <span className="no-preview">Sin imagen</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={handleCloseModal}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-modal-submit">
                  Agregar mobiliario
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}