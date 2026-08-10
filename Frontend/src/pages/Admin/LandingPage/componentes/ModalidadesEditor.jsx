import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ModalidadesEditor.css";
import { ArrowLeft, Pencil, Trash2, Upload, X } from "lucide-react";
import api from "../../../../api/axios.js";

const DEFAULT_MODALIDADES = [
  {
    id: 1,
    title: "Cóctel de bienvenida",
    description: "Sorprende a tus invitados desde su llegada con un exclusivo cóctel de bienvenida elaborado por nuestros bartenders.",
    image_url: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 2,
    title: "Coctelería 4 hrs ilimitadas",
    description: "Disfruta de cuatro horas de servicio continuo con una amplia variedad de cócteles preparados al momento.",
    image_url: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 3,
    title: "Coctelería 6 hrs ilimitadas",
    description: "Mantén el ambiente de tu evento con 6 horas de servicio de coctelería ilimitada y una amplia selección de deliciosos cócteles.",
    image_url: "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 4,
    title: "Puedes personalizar tu servicio",
    description: "Diseñamos un servicio personalizado para que tu evento sea exactamente como lo imaginas, combinando calidad, atención y detalles únicos para sorprender a tus invitados.",
    image_url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=400",
  },
];

export default function ModalidadesEditor({
  onBack,
  modalidadesData,
  onSave,
  apiBaseUrl = "/api/landing/modalities"
}) {
  const navigate = useNavigate();

  const handleGoBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate("/admin");
    }
  };

  const [modalidades, setModalidades] = useState(modalidadesData || DEFAULT_MODALIDADES);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [currentModalidad, setCurrentModalidad] = useState({
    title: "",
    description: "",
    image_url: "",
  });

  useEffect(() => {
    if (!modalidadesData) {
      fetchModalidades();
    }
  }, []);

  const fetchModalidades = async () => {
    try {
      setLoading(true);

      const response = await api.get(apiBaseUrl);

      console.log("DATOS DE MODALIDADES:", response.data);

      const data = Array.isArray(response.data) ? response.data : [];
      setModalidades(data);
    } catch (error) {
      console.error("Error cargando modalidades:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setCurrentModalidad({ title: "", description: "", image_url: "" });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (mod) => {
    setEditingId(mod.id);
    setCurrentModalidad({
      title: mod.title || mod.titulo || "",
      description: mod.description || mod.descripcion || "",
      image_url: mod.image_url || mod.imagen || "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`${apiBaseUrl}/${id}`);
      setMessage("Modalidad eliminada.");
    } catch (error) {
      console.warn("Error al eliminar en el servidor:", error);
    } finally {
      setModalidades((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleSaveModalidad = async (e) => {
    e.preventDefault();
    if (!currentModalidad.title.trim()) return;

    try {
      setLoading(true);
      if (editingId !== null) {
        let updatedData = { ...currentModalidad };
        try {
          const res = await api.put(`${apiBaseUrl}/${editingId}`, currentModalidad);
          if (res?.data?.data) updatedData = res.data.data;
        } catch (err) {
          console.warn("No se actualizó en backend, actualizando estado local:", err);
        }

        setModalidades((prev) =>
          prev.map((item) => (item.id === editingId ? { ...item, ...updatedData } : item))
        );
        setMessage("Modalidad actualizada correctamente.");
      } else {
        let nuevaLocal = {
          id: Date.now(),
          ...currentModalidad,
          image_url:
            currentModalidad.image_url ||
            "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&q=80&w=400",
        };

        try {
          const res = await api.post(apiBaseUrl, currentModalidad);
          if (res?.data?.data) nuevaLocal = res.data.data;
        } catch (err) {
          console.error("Error al crear modalidad:", err.response?.data || err.message);
        }

        setModalidades((prev) => [...prev, nuevaLocal]);
        setMessage("Modalidad creada correctamente.");
      }

      setIsModalOpen(false);
      if (onSave) onSave(modalidades);
    } finally {
      setLoading(false);
    }
  };

  const handleImageMockUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setCurrentModalidad((prev) => ({ ...prev, image_url: imageUrl }));
    }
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
          {loading ? (
            <div style={{ padding: "2rem", textAlign: "center" }}>Cargando modalidades...</div>
          ) : modalidades.length === 0 ? (
            <div style={{ padding: "2rem", textAlign: "center" }}>No hay modalidades registradas.</div>
          ) : (
            modalidades.map((mod) => (
              <div className="table-row-grid" key={mod.id}>
                <div className="col-image">
                  <img
                    src={
                      mod.image_url ||
                      mod.imagen ||
                      "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&q=80&w=400"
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
                    onChange={handleImageMockUpload}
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
                <button type="submit" className="btn-modal-submit">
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