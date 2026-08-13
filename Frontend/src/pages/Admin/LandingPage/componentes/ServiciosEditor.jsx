import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./ServiciosEditor.css";
import { ArrowLeft, Trash2, Edit2, Upload, X, Eye } from "lucide-react";
import api from "../../../../api/axios";

const ServicioModal = ({ isOpen, onClose, onSave, servicioActual, setServicioActual }) => {
  const [imageFile, setImageFile] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("La imagen excede los 5MB permitidos.");
      return;
    }

    // Una URL blob solo existe mientras esta pestaña está abierta. Convertimos
    // el archivo a Base64 para que el backend pueda guardarlo en la base de datos.
    const reader = new FileReader();
    reader.onload = (event) => {
      setImageFile(file);
      setServicioActual({
        ...servicioActual,
        image_url: event.target.result,
      });
    };
    reader.readAsDataURL(file);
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
}) {
  const navigate = useNavigate();

  const handleGoBack = () => {
    if (typeof onBack === "function") {
      onBack();
    } else {
      navigate("/admin");
    }
  };

  const [localServicios, setLocalServicios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const servicios = serviciosProp || localServicios;
  const setServicios = setServiciosProp || setLocalServicios;

  useEffect(() => {
    fetchServicios();
  }, []);

  const fetchServicios = async () => {
    try {
      setLoading(true);
      const response = await api.get("/api/landing/servicios");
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

  const handleSaveServicio = async (imageFile) => {
    try {
      setLoading(true);

      if (servicioActual.id) {
        // EDITAR
        const response = await api.put(
          `/api/landing/servicios/${servicioActual.id}`,
          {
            title: servicioActual.title,
            image_url: servicioActual.image_url || null,
          }
        );

        const servicioActualizado = response?.data?.data ?? response?.data;

        setServicios(
          servicios.map((s) =>
            s.id === servicioActualizado.id ? servicioActualizado : s
          )
        );
        setMessage("Servicio actualizado correctamente.");
      } else {
        // AGREGAR
        const response = await api.post("/api/landing/servicios", {
          title: servicioActual.title,
          image_url: servicioActual.image_url || null,
        });

        const nuevoServicio = response?.data?.data ?? response?.data;

        setServicios([...servicios, nuevoServicio]);
        setMessage("Servicio creado correctamente.");
      }

      handleCloseModal();
    } catch (error) {
      console.error("Error guardando servicio:", error);
      setMessage("No se pudo guardar el servicio.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteServicio = async (id) => {
    try {
      setLoading(true);
      await api.delete(`/api/landing/servicios/${id}`);
      setServicios(servicios.filter((s) => s.id !== id));
      setMessage("Servicio eliminado correctamente.");
    } catch (error) {
      console.error("Error eliminando servicio:", error);
      setMessage("No se pudo eliminar el servicio.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="servicios-container">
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

      {message && <div className="success-banner-msg">{message}</div>}

      {/* CARD / TABLA SIN COLUMNA DE DESCRIPCIÓN */}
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
          ) : (
            servicios.map((item) => (
              <div key={item.id} className="table-row-grid">
                <div className="col-image">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.title} />
                  ) : (
                    <div className="no-img-placeholder">Sin imagen</div>
                  )}
                </div>
                <div className="col-titulo">
                  <h4>{item.title}</h4>
                </div>
                <div className="col-acciones">
                  <button
                    className="action-btn"
                    onClick={() => handleDeleteServicio(item.id)}
                    type="button"
                    title="Eliminar"
                  >
                    <Trash2 size={18} />
                  </button>
                  <button
                    className="action-btn"
                    onClick={() => handleOpenEditModal(item)}
                    type="button"
                    title="Editar"
                  >
                    <Edit2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <button className="btn-add-servicio-bottom" onClick={handleOpenAddModal} type="button">
        + Agregar servicio
      </button>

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
