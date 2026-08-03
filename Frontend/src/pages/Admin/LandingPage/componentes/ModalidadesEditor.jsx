import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ModalidadesEditor.css";
import { ArrowLeft, Pencil, Trash2, Upload, X } from "lucide-react";
import api from "../../../../api/axios.js";
const DEFAULT_MODALIDADES = [
  {
    id: 1,
    titulo: "Cóctel de bienvenida",
    descripcion:
      "Sorprende a tus invitados desde su llegada con un exclusivo cóctel de bienvenida elaborado por nuestros bartenders.",
    imagen:
      "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 2,
    titulo: "Coctelería 4 hrs ilimitadas",
    descripcion:
      "Disfruta de cuatro horas de servicio continuo con una amplia variedad de cócteles preparados al momento.",
    imagen:
      "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 3,
    titulo: "Coctelería 6 hrs ilimitadas",
    descripcion:
      "Mantén el ambiente de tu evento con 6 horas de servicio de coctelería ilimitada y una amplia selección de deliciosos cócteles.",
    imagen:
      "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?auto=format&fit=crop&q=80&w=400",
  },
  {
    id: 4,
    titulo: "Puedes personalizar tu servicio",
    descripcion:
      "Diseñamos un servicio personalizado para que tu evento sea exactamente como lo imaginas, combinando calidad, atención y detalles únicos para sorprender a tus invitados.",
    imagen:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=400",
  },
];
export default function ModalidadesEditor({ onBack, modalidadesData, onSave, apiBaseUrl = "/api" }) {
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
    titulo: "",
    descripcion: "",
    imagen: "",
  });
  useEffect(() => {
    if (!modalidadesData) {
      fetchModalidades();
    }
  }, []);
  const fetchModalidades = async () => {
    try {
      setLoading(true);
      const response = await api.get(`${apiBaseUrl}/modalidades`);
      const data = Array.isArray(response?.data) ? response.data : [];
      if (data.length > 0) {
        setModalidades(data);
      }
    } catch (error) {
      console.error("Error al cargar modalidades del servidor:", error);
    } finally {
      setLoading(false);
    }
  };
  const handleOpenAdd = () => {
    setEditingId(null);
    setCurrentModalidad({ titulo: "", descripcion: "", imagen: "" });
    setIsModalOpen(true);
  };
  const handleOpenEdit = (mod) => {
    setEditingId(mod.id);
    setCurrentModalidad({
      titulo: mod.titulo || "",
      descripcion: mod.descripcion || "",
      imagen: mod.imagen || "",
    });
    setIsModalOpen(true);
  };
  const handleDelete = async (id) => {
    try {
      await api.delete(`${apiBaseUrl}/modalidades/${id}`);
      setMessage("Modalidad eliminada.");
    } catch (error) {
      console.warn("No se pudo eliminar en backend, eliminando en vista local:", error);
    } finally {
      setModalidades((prev) => prev.filter((item) => item.id !== id));
    }
  };
  const handleSaveModalidad = async (e) => {
    e.preventDefault();
    if (!currentModalidad.titulo.trim()) return;
    try {
      setLoading(true);
      if (editingId !== null) {
        try {
          await api.put(`${apiBaseUrl}/modalidades/${editingId}`, currentModalidad);
        } catch (err) {
          console.warn("No se actualizó en backend, actualizando local:", err);
        }
        setModalidades((prev) =>
          prev.map((item) =>
            item.id === editingId ? { ...item, ...currentModalidad } : item
          )
        );
        setMessage("Modalidad actualizada.");
      } else {
        const nuevaLocal = {
          id: Date.now(),
          ...currentModalidad,
          imagen:
            currentModalidad.imagen ||
            "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&q=80&w=400",
        };
        try {
          const res = await api.post(`${apiBaseUrl}/modalidades`, currentModalidad);
          if (res?.data?.id) nuevaLocal.id = res.data.id;
        } catch (err) {
          console.warn("No se guardó en backend, agregando local:", err);
        }
        setModalidades((prev) => [...prev, nuevaLocal]);
        setMessage("Modalidad creada.");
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
      setCurrentModalidad((prev) => ({ ...prev, imagen: imageUrl }));
    }
  };
  return (
    <div className="modalidades-container">
      {/* HEADER PRINCIPAL */}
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
      {message && <div className="success-banner-msg" style={{ margin: "1rem 0", padding: "0.75rem", background: "#d1fae5", color: "#065f46", borderRadius: "8px" }}>{message}</div>}
      {/* TABLA PRINCIPAL / CARD EN BLANCO */}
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
                    src={mod.imagen || "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&q=80&w=400"}
                    alt={mod.titulo}
                  />
                </div>
                <div className="col-titulo">
                  <h4>{mod.titulo}</h4>
                </div>
                <div className="col-desc">
                  <p>{mod.descripcion}</p>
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
      {/* BOTÓN INFERIOR AGREGAR MODALIDAD */}
      <button className="btn-add-modalidad-bottom" onClick={handleOpenAdd} type="button">
        + Agregar modalidad
      </button>
      {/* MODAL / POPUP DE AGREGAR / EDITAR */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <div className="modal-title-group">
                <h3>
                  {editingId !== null ? "Editar modalidad" : "Agregar modalidad"}
                </h3>
              </div>
              <button
                className="modal-close-x"
                onClick={() => setIsModalOpen(false)}
                type="button"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveModalidad}>
              <div className="form-group">
                <label>Título</label>
                <input
                  type="text"
                  value={currentModalidad.titulo}
                  onChange={(e) =>
                    setCurrentModalidad({
                      ...currentModalidad,
                      titulo: e.target.value,
                    })
                  }
                  placeholder="Ej. Cóctel de bienvenida"
                  required
                />
              </div>
              <div className="form-group">
                <label>Descripción</label>
                <textarea
                  rows="3"
                  value={currentModalidad.descripcion}
                  onChange={(e) =>
                    setCurrentModalidad({
                      ...currentModalidad,
                      descripcion: e.target.value,
                    })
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
                    {currentModalidad.imagen ? (
                      <img src={currentModalidad.imagen} alt="Vista previa" />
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
