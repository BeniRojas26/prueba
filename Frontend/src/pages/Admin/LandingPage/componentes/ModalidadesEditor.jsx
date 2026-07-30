import { useState } from "react";
import "./ModalidadesEditor.css";
import { ArrowLeft, Plus, Pencil, Trash2, Upload, X } from "lucide-react";

export default function ModalidadesEditor({ onBack, modalidadesData, onSave }) {
  const [modalidades, setModalidades] = useState(
    modalidadesData || [
      {
        id: 1,
        titulo: "Cóctel de bienvenida",
        descripcion: "Sorprende a tus invitados desde su llegada con un exclusivo cóctel de bienvenida elaborado por nuestros bartenders.",
        imagen: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=400"
      },
      {
        id: 2,
        titulo: "Coctelería 4 hrs ilimitadas",
        descripcion: "Disfruta de cuatro horas de servicio continuo con una amplia variedad de cócteles preparados al momento.",
        imagen: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&q=80&w=400"
      },
      {
        id: 3,
        titulo: "Coctelería 6 hrs ilimitadas",
        descripcion: "Mantén el ambiente de tu evento con 6 horas de servicio de coctelería ilimitada y una amplia selección de deliciosos cócteles.",
        imagen: "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?auto=format&fit=crop&q=80&w=400"
      },
      {
        id: 4,
        titulo: "Puedes personalizar tu servicio",
        descripcion: "Diseñamos un servicio personalizado para que tu evento sea exactamente como lo imaginas, combinando calidad, atención y detalles únicos para sorprender a tus invitados.",
        imagen: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=400"
      }
    ]
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [currentModalidad, setCurrentModalidad] = useState({
    titulo: "",
    descripcion: "",
    imagen: ""
  });

  const handleOpenAdd = () => {
    setEditingId(null);
    setCurrentModalidad({ titulo: "", descripcion: "", imagen: "" });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (mod) => {
    setEditingId(mod.id);
    setCurrentModalidad({ titulo: mod.titulo, descripcion: mod.descripcion, imagen: mod.imagen });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    setModalidades(modalidades.filter((item) => item.id !== id));
  };

  const handleSaveModalidad = (e) => {
    e.preventDefault();
    if (!currentModalidad.titulo.trim()) return;

    if (editingId !== null) {
      setModalidades(
        modalidades.map((item) => (item.id === editingId ? { ...item, ...currentModalidad } : item))
      );
    } else {
      const nueva = {
        id: Date.now(),
        ...currentModalidad,
        imagen: currentModalidad.imagen || "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&q=80&w=400"
      };
      setModalidades([...modalidades, nueva]);
    }
    setIsModalOpen(false);
  };

  const handleImageMockUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setCurrentModalidad((prev) => ({ ...prev, imagen: imageUrl }));
    }
  };

  return (
    <div className="modalidades-editor-container">
      {/* HEADER PRINCIPAL */}
      <header className="editor-header">
        <div className="header-left">
          <button className="btn-back" onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1>Modalidades de Coctelería</h1>
            <p className="subtitle">Administra las modalidades que ofrece tu coctelería.</p>
          </div>
        </div>

        <div className="header-actions">
          <button className="btn-cancel" onClick={onBack}>
            Cancelar
          </button>
          <button className="btn-save-main" onClick={() => onSave && onSave(modalidades)}>
            Guardar cambios
          </button>
        </div>
      </header>

      {/* TABLA DE MODALIDADES */}
      <div className="modalidades-table-card">
        <table className="modalidades-table">
          <thead>
            <tr>
              <th>Imagen</th>
              <th>Título</th>
              <th>Descripción</th>
              <th className="text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {modalidades.map((mod) => (
              <tr key={mod.id}>
                <td className="col-img">
                  <img src={mod.imagen} alt={mod.titulo} className="table-img-preview" />
                </td>
                <td className="col-title">
                  <strong>{mod.titulo}</strong>
                </td>
                <td className="col-desc">
                  <p>{mod.descripcion}</p>
                </td>
                <td className="col-actions">
                  <div className="actions-wrapper">
                    <button className="btn-icon" onClick={() => handleOpenEdit(mod)} title="Editar">
                      <Pencil size={18} />
                    </button>
                    <button className="btn-icon text-danger" onClick={() => handleDelete(mod.id)} title="Eliminar">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="table-footer-action">
          <button className="btn-add-modalidad" onClick={handleOpenAdd}>
            <Plus size={18} /> Agregar modalidad
          </button>
        </div>
      </div>

      {/* MODAL / POPUP DE AGREGAR / EDITAR */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h2>{editingId !== null ? "Editar modalidad" : "Agregar modalidad"}</h2>
              <button className="btn-close" onClick={() => setIsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveModalidad}>
              <div className="form-group">
                <label>Título</label>
                <input
                  type="text"
                  value={currentModalidad.titulo}
                  onChange={(e) => setCurrentModalidad({ ...currentModalidad, titulo: e.target.value })}
                  placeholder="Ej. Cóctel de bienvenida"
                  required
                />
              </div>

              <div className="form-group">
                <label>Descripción</label>
                <textarea
                  rows="3"
                  value={currentModalidad.descripcion}
                  onChange={(e) => setCurrentModalidad({ ...currentModalidad, descripcion: e.target.value })}
                  placeholder="Ej. Sorprende a tus invitados desde su llegada..."
                />
              </div>

              <div className="form-row-media">
                <div className="form-group">
                  <label>Imagen</label>
                  <div className="upload-box">
                    <input type="file" accept="image/*" id="file-upload" onChange={handleImageMockUpload} className="file-input-hidden" />
                    <label htmlFor="file-upload" className="upload-label">
                      <Upload size={20} />
                      <span>Subir imagen</span>
                      <small>PNG, JPG (max. 5MB)</small>
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label>Vista previa</label>
                  <div className="preview-box">
                    {currentModalidad.imagen ? (
                      <img src={currentModalidad.imagen} alt="Vista previa" className="modal-img-preview" />
                    ) : (
                      <span className="preview-placeholder">Sin imagen</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="modal-footer-actions">
                <button type="button" className="btn-cancel" onClick={() => setIsModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-submit">
                  {editingId !== null ? "Guardar cambios" : "Agregar modalidad"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}