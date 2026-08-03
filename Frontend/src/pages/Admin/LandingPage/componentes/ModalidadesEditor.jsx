import { useEffect, useState } from "react";
import "./ModalidadesEditor.css";
import { ArrowLeft, Plus, Pencil, Trash2, Upload, X, Sparkles } from "lucide-react";
import api from "../../../../api/axios.js";

export default function ModalidadesEditor({ onBack, apiBaseUrl = "/api", onSave }) {
  const [modalidades, setModalidades] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchModalidades();
  }, []);

  const fetchModalidades = async () => {
    try {
      setLoading(true);
      const response = await api.get(`${apiBaseUrl}/landing/mobiliario`);
      const data = Array.isArray(response?.data) ? response.data : [];
      setModalidades(data);
    } catch (error) {
      console.error("Error al cargar modalidades:", error);
      setMessage("No se pudieron cargar las modalidades.");
    } finally {
      setLoading(false);
    }
  };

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

  const handleDelete = async (id) => {
    try {
      await api.delete(`${apiBaseUrl}/landing/mobiliario/${id}`);
      setModalidades((prev) => prev.filter((item) => item.id !== id));
      setMessage("Modalidad eliminada.");
    } catch (error) {
      console.error("Error al eliminar modalidad:", error);
      setMessage("No se pudo eliminar la modalidad.");
    }
  };

  const handleSaveModalidad = async (e) => {
    e.preventDefault();
    if (!currentModalidad.titulo.trim()) return;

    try {
      setLoading(true);
      if (editingId !== null) {
        const response = await api.put(`${apiBaseUrl}/landing/mobiliario/${editingId}`, {
          titulo: currentModalidad.titulo,
          descripcion: currentModalidad.descripcion,
        });
        const updated = response?.data?.data ?? response?.data ?? null;
        if (updated) {
          setModalidades((prev) => prev.map((item) => (item.id === editingId ? updated : item)));
        }
        setMessage("Modalidad actualizada.");
      } else {
        const response = await api.post(`${apiBaseUrl}/landing/mobiliario`, {
          titulo: currentModalidad.titulo,
          descripcion: currentModalidad.descripcion,
        });
        const created = response?.data?.data ?? response?.data ?? null;
        if (created) {
          setModalidades((prev) => [created, ...prev]);
        }
        setMessage("Modalidad creada.");
      }
      setIsModalOpen(false);
      if (onSave) onSave(modalidades);
    } catch (error) {
      console.error("Error al guardar modalidad:", error);
      setMessage("No se pudo guardar la modalidad.");
    } finally {
      setLoading(false);
    }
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
      <header className="editor-header">
        <div className="header-left">
          <button className="btn-back" onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1>Modalidades de Coctelería</h1>
            <p className="subtitle">Administra las experiencias que aparecen en la landing page.</p>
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

      {message && <div className="success-banner-msg">{message}</div>}

      <div className="modalidades-table-card">
        {loading ? (
          <div className="empty-state-card">Cargando modalidades...</div>
        ) : modalidades.length === 0 ? (
          <div className="empty-state-card">No hay modalidades registradas.</div>
        ) : (
          <div className="modalidades-grid">
            {modalidades.map((mod) => (
              <div key={mod.id} className="modalidad-card">
                <img src={mod.imagen || "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&q=80&w=400"} alt={mod.titulo} className="modalidad-image" />
                <div className="modalidad-body">
                  <div className="modalidad-badge">
                    <Sparkles size={14} /> Servicio premium
                  </div>
                  <h3>{mod.titulo}</h3>
                  <p>{mod.descripcion}</p>
                  <div className="modalidad-actions">
                    <button className="btn-icon" onClick={() => handleOpenEdit(mod)} title="Editar">
                      <Pencil size={18} />
                    </button>
                    <button className="btn-icon text-danger" onClick={() => handleDelete(mod.id)} title="Eliminar">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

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