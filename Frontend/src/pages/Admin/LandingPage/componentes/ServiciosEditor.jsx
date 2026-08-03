<<<<<<< HEAD
import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; // 👈 1. Importado correctamente
=======
import React, { useState, useEffect } from "react";
>>>>>>> 1c2a6d4b6851e24584bb80bb625654e937270b59
import "./ServiciosEditor.css";
import { ArrowLeft, Trash2, Edit2, Upload, X, Eye } from "lucide-react";
import api from "../../../../api/axios.js";

// Modal emergente para agregar / editar servicio
const ServicioModal = ({ isOpen, onClose, onSave, servicioActual, setServicioActual }) => {
  const [imageFile, setImageFile] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setServicioActual({
        ...servicioActual,
        image_url: URL.createObjectURL(file),
      });
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    onSave(imageFile);
    setImageFile(null);
  };

  if (!isOpen) return null;

  const esEdicion = Boolean(servicioActual && servicioActual.id);

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <div className="modal-title-group">
            <button className="modal-back-btn" onClick={onClose} type="button">
              <ArrowLeft size={18} />
            </button>
            <h3>{esEdicion ? "Editar servicio" : "Agregar servicio"}</h3>
          </div>
          <button className="modal-close-x" onClick={onClose} type="button">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave}>
          <div className="form-group">
            <label>Título</label>
            <input
              type="text"
              placeholder="Ej. Bartenders profesionales"
              value={servicioActual?.title || ""}
              onChange={(e) =>
                setServicioActual({ ...servicioActual, title: e.target.value })
              }
              required
            />
          </div>

          <div className="image-upload-grid">
            <div className="upload-box-wrapper">
              <label>Imagen</label>
              <label className="upload-dropzone">
                <Upload size={22} className="upload-icon" />
                <span>Subir imagen</span>
                <small>PNG, JPG (max. 10MB)</small>
                <input
                  type="file"
                  accept="image/png, image/jpeg"
                  onChange={handleImageChange}
                  hidden
                />
              </label>
            </div>

            <div className="preview-box-wrapper">
              <label>Vista previa</label>
              <div className="preview-image-container">
                {servicioActual?.image_url ? (
                  <img src={servicioActual.image_url} alt="Vista previa" />
                ) : (
                  <div className="no-preview">
                    <Eye size={24} />
                    <span>Sin imagen</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-modal-cancel" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-modal-submit">
              {esEdicion ? "Guardar cambios" : "Agregar servicio"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default function ServiciosEditor({
  servicios: serviciosProp,
  setServicios: setServiciosProp,
  onSaveAll,
  onBack,
  apiBaseUrl = "/api",
}) {
<<<<<<< HEAD
  const navigate = useNavigate();

  const handleGoBack = () => {
    if (typeof onBack === "function") {
      onBack();
    } else {
      navigate("/admin");
    }
  };

  const [localServicios, setLocalServicios] = useState([
    {
      id: 1,
      title: "Bartenders profesionales",
      image_url: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=300",
    },
    {
      id: 2,
      title: "Barras móviles iluminadas",
      image_url: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=300",
    },
  ]);
=======
  const [localServicios, setLocalServicios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
>>>>>>> 1c2a6d4b6851e24584bb80bb625654e937270b59

  const servicios = serviciosProp || localServicios;
  const setServicios = setServiciosProp || setLocalServicios;

  useEffect(() => {
    fetchServicios();
  }, []);

  const fetchServicios = async () => {
    try {
      setLoading(true);
      const response = await api.get(`${apiBaseUrl}/landing/servicios`);
      const data = Array.isArray(response?.data) ? response.data : [];
      setServicios(data);
    } catch (error) {
      console.error("Error al cargar servicios:", error);
      setMessage("No se pudieron cargar los servicios.");
    } finally {
      setLoading(false);
    }
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [servicioActual, setServicioActual] = useState({ title: "", image_url: "" });

  const handleOpenAddModal = () => {
    setServicioActual({ title: "", image_url: "" });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (servicio) => {
    setServicioActual(servicio);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setServicioActual({ title: "", image_url: "" });
  };

  const handleSaveServicio = async () => {
    try {
      if (servicioActual.id) {
        const response = await api.put(`${apiBaseUrl}/landing/servicios/${servicioActual.id}`, {
          title: servicioActual.title,
          image_url: servicioActual.image_url,
        });
        const updated = response?.data?.data ?? response?.data ?? null;
        if (updated) {
          setServicios((prev) => prev.map((s) => (s.id === servicioActual.id ? updated : s)));
        }
        setMessage("Servicio actualizado.");
      } else {
        const response = await api.post(`${apiBaseUrl}/landing/servicios`, {
          title: servicioActual.title,
          image_url: servicioActual.image_url,
        });
        const created = response?.data?.data ?? response?.data ?? null;
        if (created) {
          setServicios((prev) => [created, ...prev]);
        }
        setMessage("Servicio creado.");
      }
      handleCloseModal();
    } catch (error) {
      console.error("Error al guardar servicio:", error);
      setMessage("No se pudo guardar el servicio.");
    }
  };

  const handleDeleteServicio = async (id) => {
    try {
      await api.delete(`${apiBaseUrl}/landing/servicios/${id}`);
      setServicios((prev) => prev.filter((s) => s.id !== id));
      setMessage("Servicio eliminado.");
    } catch (error) {
      console.error("Error al eliminar servicio:", error);
      setMessage("No se pudo eliminar el servicio.");
    }
  };

  return (
    <div className="servicios-container">
      {/* CABECERA */}
      <div className="servicios-header">
        <div className="header-left">
          <button className="btn-back" onClick={handleGoBack} type="button">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2>Servicios</h2>
            <p>Administra los servicios que ofreces en tu landing page.</p>
          </div>
        </div>

        <div className="header-actions">
          <button className="btn-cancel" onClick={handleGoBack} type="button">
            Cancelar
          </button>
          <button className="btn-save-main" onClick={onSaveAll || handleGoBack} type="button">
            Guardar cambios
          </button>
        </div>
      </div>

<<<<<<< HEAD
      {/* CARD / TABLA */}
=======
      {message && <div className="success-banner-msg">{message}</div>}

      {/* CARD / TABLA SIN COLUMNA DE DESCRIPCIÓN */}
>>>>>>> 1c2a6d4b6851e24584bb80bb625654e937270b59
      <div className="servicios-card-table">
        <div className="table-header-grid">
          <span>Imagen</span>
          <span>Título</span>
          <span className="text-right">Acciones</span>
        </div>

        <div className="table-body">
          {loading ? (
            <div className="empty-state-card">Cargando servicios...</div>
          ) : servicios.length === 0 ? (
            <div className="empty-state-card">No hay servicios registrados.</div>
          ) : servicios.map((item) => (
            <div key={item.id} className="table-row-grid">
              <div className="col-image">
                <img src={item.image_url || "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=300"} alt={item.title} />
              </div>
              <div className="col-titulo">
                <h4>{item.title}</h4>
              </div>
              <div className="col-acciones">
                <button
                  className="action-btn"
                  onClick={() => handleDeleteServicio(item.id)}
                  type="button"
                >
                  <Trash2 size={18} />
                </button>
                <button
                  className="action-btn"
                  onClick={() => handleOpenEditModal(item)}
                  type="button"
                >
                  <Edit2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BOTÓN INFERIOR */}
      <button className="btn-add-servicio-bottom" onClick={handleOpenAddModal} type="button">
        + Agregar servicio
      </button>

      {/* MODAL POP-UP */}
      <ServicioModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveServicio}
        servicioActual={servicioActual}
        setServicioActual={setServicioActual}
      />
    </div>
  );
}