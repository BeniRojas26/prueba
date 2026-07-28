import React, { useState } from "react";
import "./ServiciosEditor.css";
import { ArrowLeft, Trash2, Edit3, X, UploadCloud, Eye } from "lucide-react";

// Componente para renderizar la tabla de servicios
const ServiciosTable = ({ servicios, onEdit, onDelete }) => {
  return (
    <div className="tabla-servicios-container">
      <div className="tabla-header">
        <div className="col-imagen">Imagen</div>
        <div className="col-titulo">Título</div>
        <div className="col-acciones">Acciones</div>
      </div>
      <div className="tabla-body">
        {servicios.map((servicio) => (
          <div className="tabla-row" key={servicio.id}>
            <div className="col-imagen">
              <img
                src={servicio.image_url || "https://via.placeholder.com/150x100"}
                alt={servicio.title}
                className="img-preview-tabla"
              />
            </div>
            <div className="col-titulo">{servicio.title}</div>
            <div className="col-acciones">
              <button
                className="btn-accion edit"
                onClick={() => onEdit(servicio)}
                title="Editar"
              >
                <Edit3 size={18} />
              </button>
              <button
                className="btn-accion delete"
                onClick={() => onDelete(servicio.id)}
                title="Eliminar"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Componente del Modal para agregar/editar
const ServicioModal = ({ isOpen, onClose, onSave, servicioActual, setServicioActual }) => {
  const [imageFile, setImageFile] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      // Actualizamos la url temporal en el estado del servicio actual para la vista previa
      setServicioActual({
        ...servicioActual,
        image_url: URL.createObjectURL(file),
      });
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    // Aquí pasaríamos el archivo de imagen real si fuera necesario para subir
    onSave(imageFile);
    setImageFile(null); // Reseteamos el input file
  };

  if (!isOpen) return null;

  const esEdicion = servicioActual && servicioActual.id;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <button className="btn-back-modal" onClick={onClose}>
            <ArrowLeft size={18} />
          </button>
          <h2>{esEdicion ? "Editar servicio" : "Agregar servicio"}</h2>
          <button className="btn-close-modal" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSave} className="modal-form">
          <div className="form-group">
            <label htmlFor="titulo">Título</label>
            <input
              type="text"
              id="titulo"
              placeholder="Ej. Bartenders profesionales"
              value={servicioActual.title}
              onChange={(e) =>
                setServicioActual({ ...servicioActual, title: e.target.value })
              }
              required
            />
          </div>

          <div className="form-row-images">
            <div className="form-group upload-section">
              <label>Imagen</label>
              <div className="upload-box">
                <input
                  type="file"
                  id="imageUpload"
                  accept="image/png, image/jpeg"
                  onChange={handleImageChange}
                  style={{ display: "none" }}
                />
                <label htmlFor="imageUpload" className="upload-label">
                  <UploadCloud size={32} />
                  <span>Subir imagen</span>
                  <small>png, jpg (max. 5mb)</small>
                </label>
              </div>
            </div>

            <div className="form-group preview-section">
              <label>Vista previa</label>
              <div className="preview-box">
                {servicioActual.image_url ? (
                  <img
                    src={servicioActual.image_url}
                    alt="Vista previa"
                    className="img-preview-modal"
                  />
                ) : (
                  <div className="no-image-preview">
                    <Eye size={32} />
                    <span>Sin imagen</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn-modal-cancel"
              onClick={onClose}
            >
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

export default function ServiciosEditor({ servicios, setServicios, onSaveAll }) {
  const [vistaActual, setVistaActual] = useState("menu");
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [servicioActual, setServicioActual] = useState({ title: "", image_url: "" });

  const handleOpenModal = (servicio = { title: "", image_url: "" }) => {
    setServicioActual(servicio);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setServicioActual({ title: "", image_url: "" });
  };

  const handleSaveServicio = (imageFile) => {
    if (servicioActual.id) {
      // Editar existente
      setServicios(
        servicios.map((s) =>
          s.id === servicioActual.id ? servicioActual : s
        )
      );
    } else {
      // Agregar nuevo (generamos una ID temporal para mock)
      const nuevoServicio = {
        ...servicioActual,
        id: Date.now(),
      };
      setServicios([...servicios, nuevoServicio]);
    }
    // NOTA: Aquí deberías manejar la lógica de subida de imagen real si imageFile existe
    handleCloseModal();
  };

  const handleDeleteServicio = (id) => {
    if (window.confirm("¿Seguro que quieres eliminar este servicio?")) {
      setServicios(servicios.filter((s) => s.id !== id));
    }
  };

  return (
    <div className="servicios-editor-view">
      <header className="header-view-admin">
        <div className="title-area">
          <button
            className="btn-back-main"
            onClick={() => {
              /* Lógica para volver al menú principal */
            }}
          >
            <ArrowLeft size={22} />
          </button>
          <h1>Servicios</h1>
        </div>
        <div className="actions-header">
          <button
            className="btn-cancel"
            onClick={() => {
              /* Lógica para cancelar cambios */
            }}
          >
            Cancelar
          </button>
          <button className="btn-save-all" onClick={onSaveAll}>
            Guardar cambios
          </button>
        </div>
      </header>

      <p className="subtitle-view">
        Administra los servicios que ofreces en tu landing page.
      </p>

      {/* Grid de tarjetas o Tabla de edición */}
      {vistaActual === "menu" ? (
        <div className="servicios-content">
          <ServiciosTable
            servicios={servicios}
            onEdit={handleOpenModal}
            onDelete={handleDeleteServicio}
          />
          <button
            className="btn-add-servicio"
            onClick={() => handleOpenModal()}
          >
            + Agregar servicio
          </button>
        </div>
      ) : (
        <p>Vista de edición detallada (no implementada según capturas)</p>
      )}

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