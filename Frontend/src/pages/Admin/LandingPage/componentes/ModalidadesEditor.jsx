import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ModalidadesEditor.css";
import { ArrowLeft, Pencil, Trash2, Upload, X } from "lucide-react";
import api from "../../../../api/axios.js";
import { API_URL } from "../../../../api/config";

export default function ModalidadesEditor({
  onBack,
  modalidadesData,
  onSave,
  apiBaseUrl = "/api/landing/modalidades"
}) {
  const navigate = useNavigate();

  const handleGoBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate("/admin");
    }
  };

  const [modalidades, setModalidades] = useState(
    Array.isArray(modalidadesData) ? modalidadesData : []
  );
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [currentModalidad, setCurrentModalidad] = useState({
    title: "",
    description: "",
    image_url: "",
    image_file: null
  });

  const fetchModalidades = async () => {
    try {
      setLoading(true);
      const response = await api.get(apiBaseUrl);
      const data = Array.isArray(response.data) ? response.data : [];
      setModalidades(data);
    } catch (error) {
      console.error("Error cargando modalidades:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!modalidadesData) {
      fetchModalidades();
    }
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setCurrentModalidad({
      title: "",
      description: "",
      image_url: "",
      image_file: null,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (mod) => {
    setEditingId(mod.id);
    setCurrentModalidad({
      title: mod.title || mod.titulo || "",
      description: mod.description || mod.descripcion || "",
      image_url: mod.image_url || mod.imagen || "",
      image_file: null,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`${apiBaseUrl}/${id}`);
      setMessage("Modalidad eliminada.");
      setModalidades((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      console.warn("Error al eliminar en el servidor:", error);
      alert("Error al eliminar la modalidad");
    }
  };

  const handleSaveModalidad = async (e) => {
    e.preventDefault();

    if (!currentModalidad.title.trim()) {
      alert("El título es obligatorio");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("title", currentModalidad.title);
      formData.append("description", currentModalidad.description || "");

      if (currentModalidad.image_file instanceof File) {
        formData.append("imagen", currentModalidad.image_file);
      }

      if (editingId !== null) {
        await api.put(`${apiBaseUrl}/${editingId}`, formData);
        setMessage("Modalidad actualizada correctamente.");
      } else {
        await api.post(apiBaseUrl, formData);
        setMessage("Modalidad creada correctamente.");
      }

      await fetchModalidades();
      setIsModalOpen(false);

      if (onSave) {
        onSave();
      }
    } catch (error) {
      console.error("ERROR GUARDANDO MODALIDAD:", error);
      alert(
        error.response?.data?.message ||
        error.response?.data?.mensaje ||
        "Error al guardar modalidad"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("La imagen excede los 5MB permitidos.");
      return;
    }

    setCurrentModalidad((prev) => ({
      ...prev,
      image_file: file,
      image_url: URL.createObjectURL(file)
    }));
  };

  return (
    <div className="modalidades-container">
      <header className="modalidades-header">
        <div className="header-left">
          <button className="btn-back" type="button" onClick={handleGoBack}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2>Modalidades de Coctelería</h2>
            <p>Administra las modalidades que ofrece tu coctelería.</p>
          </div>
        </div>
        <div className="header-actions">
          <button className="btn-cancel" type="button" onClick={handleGoBack}>
            Cancelar
          </button>
          <button
            className="btn-save-main"
            type="button"
            onClick={() => {
              if (onSave) onSave(modalidades);
              handleGoBack();
            }}
          >
            Guardar cambios
          </button>
        </div>
      </header>

      {message && (
        <div
          className="success-banner-msg"
          style={{
            margin: "1rem 0",
            padding: "0.75rem",
            background: "#d1fae5",
            color: "#065f46",
            borderRadius: "8px",
          }}
        >
          {message}
        </div>
      )}

      <div className="modalidades-card-table">
        <div className="table-header-grid">
          <div>Imagen</div>
          <div>Título</div>
          <div>Descripción</div>
          <div className="text-right">Acciones</div>
        </div>
        <div className="table-body">
          {loading && modalidades.length === 0 ? (
            <div style={{ padding: "2rem", textAlign: "center" }}>Cargando modalidades...</div>
          ) : modalidades.length === 0 ? (
            <div style={{ padding: "2rem", textAlign: "center" }}>No hay modalidades registradas.</div>
          ) : (
            modalidades.map((mod) => (
              <div className="table-row-grid" key={mod.id}>
                <div className="col-image">
                  <img
                    src={
                      mod.image_url
                        ? (mod.image_url.startsWith("http") || mod.image_url.startsWith("blob")
                          ? mod.image_url
                          : `${API_URL}/${mod.image_url}`)
                        : "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&q=80&w=400"
                    }
                    alt={mod.title || mod.titulo}
                  />
                </div>
                <div className="col-titulo">
                  <h4>{mod.title || mod.titulo}</h4>
                </div>
                <div className="col-desc">
                  <p>{mod.description || mod.descripcion}</p>
                </div>
                <div className="col-acciones">
                  <button
                    className="action-btn"
                    onClick={() => handleOpenEdit(mod)}
                    title="Editar"
                    type="button"
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    className="action-btn"
                    onClick={() => handleDelete(mod.id)}
                    title="Eliminar"
                    type="button"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <button className="btn-add-modalidad-bottom" onClick={handleOpenAdd} type="button">
        + Agregar modalidad
      </button>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <div className="modal-title-group">
                <h3>{editingId !== null ? "Editar modalidad" : "Agregar modalidad"}</h3>
              </div>
              <button className="modal-close-x" onClick={() => setIsModalOpen(false)} type="button">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveModalidad}>
              <div className="form-group">
                <label>Título</label>
                <input
                  type="text"
                  value={currentModalidad.title}
                  onChange={(e) =>
                    setCurrentModalidad({ ...currentModalidad, title: e.target.value })
                  }
                  placeholder="Ej. Cóctel de bienvenida"
                  required
                />
              </div>
              <div className="form-group">
                <label>Descripción</label>
                <textarea
                  rows="3"
                  value={currentModalidad.description}
                  onChange={(e) =>
                    setCurrentModalidad({ ...currentModalidad, description: e.target.value })
                  }
                  placeholder="Ej. Sorprende a tus invitados desde su llegada..."
                />
              </div>
              <div className="image-upload-grid">
                <div>
                  <label>Imagen</label>
                  <input
                    type="file"
                    accept="image/*"
                    id="file-upload"
                    onChange={handleImageUpload}
                    style={{ display: "none" }}
                  />
                  <label htmlFor="file-upload" className="upload-dropzone">
                    <Upload size={20} className="upload-icon" />
                    <span>Subir imagen</span>
                    <small>PNG, JPG (max. 5MB)</small>
                  </label>
                </div>
                <div>
                  <label>Vista previa</label>
                  <div className="preview-image-container">
                    {currentModalidad.image_url ? (
                      <img src={currentModalidad.image_url} alt="Vista previa" />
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
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-modal-submit" disabled={loading}>
                  {loading ? "Guardando..." : (editingId !== null ? "Guardar cambios" : "Agregar modalidad")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
