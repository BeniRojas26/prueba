import { useState, useRef, useEffect } from "react";
import "./MobiliarioEditor.css";
import api from "../../../../api/axios";
import { API_URL } from "../../../../api/config";
import { Trash2, Upload, ArrowLeft } from "lucide-react";

const FALLBACK_IMAGE = "";

export default function MobiliarioEditor({ onBack }) {
  const [items, setItems] = useState([]);
  const [modalAbierto, setModalAbierto] = useState(false);

  const [nuevoMobiliario, setNuevoMobiliario] = useState({
    nombre: "",
    descripcion: "",
    imagen: "",
    disponibilidad: "SUJETO A DISPONIBILIDAD",
    capacidad_personas: "",
    precio_extra: ""
  });

  const cargarMobiliario = async () => {
    try {
      const response = await api.get("/api/mobiliario");
      if (Array.isArray(response.data)) {
        setItems(response.data);
      } else {
        setItems([]);
      }
    } catch (error) {
      console.error("Error al cargar mobiliario:", error);
      setItems([]);
    }
  };

  useEffect(() => {
    cargarMobiliario();
  }, []);

  const fileInputRef = useRef(null);
  const editFileInputRef = useRef({});

  // C. REDIMENSIONAR Y COMPRIMIR IMAGEN (Evita Error 413 Payload Too Large)
  const handleImageUpload = (e, callback) => {
    const file = e.target.files[0];

    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("La imagen excede los 5MB permitidos.");
      return;
    }

    callback(file);
  };

  const handleChange = (id, field, value) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id_mobiliario === id ? { ...item, [field]: value } : item
      )
    );
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Eliminar este mobiliario?")) return;
    try {
      await api.delete(`/api/mobiliario/${id}`);
      cargarMobiliario();
    } catch (error) {
      console.error(error);
      alert("Error al eliminar");
    }
  };

  // A. BOTÓN AGREGAR CORREGIDO
  const handleAgregarNuevo = async () => {
    if (!nuevoMobiliario.nombre) {
      alert("El nombre es obligatorio");
      return;
    }

    try {
      const formData = new FormData();

      formData.append("nombre", nuevoMobiliario.nombre);
      formData.append("descripcion", nuevoMobiliario.descripcion);
      formData.append("disponibilidad", nuevoMobiliario.disponibilidad);
      formData.append("capacidad_personas", nuevoMobiliario.capacidad_personas);
      formData.append("precio_extra", nuevoMobiliario.precio_extra || 0);

      if (nuevoMobiliario.imagen instanceof File) {
        formData.append("imagen", nuevoMobiliario.imagen);
      }

      const response = await api.post("/api/mobiliario", formData);

      console.log("RESPUESTA:", response.data);

      setModalAbierto(false);

      setNuevoMobiliario({
        nombre: "",
        descripcion: "",
        imagen: "",
        disponibilidad: "SUJETO A DISPONIBILIDAD",
        capacidad_personas: "",
        precio_extra: ""
      });

      cargarMobiliario();

    } catch (error) {
      console.log("========== ERROR EN POST ==========");
      console.log(error);
      console.log("STATUS:", error.response?.status);
      console.log("DATA:", error.response?.data);
      console.log("===================================");

      alert("Error al guardar el mobiliario");
    }
  };

  // B. BOTÓN GUARDAR CAMBIOS CORREGIDO
  const handleGuardarCambios = async () => {
    try {
      const peticiones = items.map((item) => {
        const formData = new FormData();

        formData.append("nombre", item.nombre || "");
        formData.append("descripcion", item.descripcion || "");
        formData.append(
          "disponibilidad",
          item.disponibilidad || "SUJETO A DISPONIBILIDAD"
        );
        formData.append(
          "capacidad_personas",
          item.capacidad_personas || ""
        );
        formData.append(
          "precio_extra",
          item.precio_extra || 0
        );

        // Si se seleccionó una imagen nueva
        if (item.imagen instanceof File) {
          formData.append("imagen", item.imagen);
        } else if (typeof item.imagen === "string") {
          // Conservamos la imagen anterior
          formData.append("imagen", item.imagen);
        }

        return api.put(
          `/api/mobiliario/${item.id_mobiliario}`,
          formData
        );
      });

      await Promise.all(peticiones);

      alert("Cambios guardados correctamente");

      cargarMobiliario();

    } catch (error) {
      console.error("Error en PUT masivo:", error);
      console.error("Respuesta:", error.response?.data);

      alert("Error al guardar cambios");
    }
  };

  return (
    <div className="mobiliario-editor-container">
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
          <button className="btn-cancel" onClick={onBack}>Cancelar</button>
          <button className="btn-save-main" onClick={handleGuardarCambios}>Guardar cambios</button>
        </div>
      </header>

      <div className="mobiliario-grid">
        {items?.map((item) => (
          <div key={item.id_mobiliario} className="mobiliario-card">
            <div
              className="card-image-preview"
              style={{
                backgroundImage: item.imagen
                  ? `url(${item.imagen instanceof File
                    ? URL.createObjectURL(item.imagen)
                    : item.imagen.startsWith("http")
                      ? item.imagen
                      : `${API_URL}/${item.imagen}`
                  })`
                  : "none",
                backgroundColor: "#f1f5f9"
              }}
            >
              {!item.imagen && (
                <span className="no-img-text">Sin imagen</span>
              )}
            </div>

            <div className="card-form">
              <div className="form-group">
                <label>Nombre:</label>
                <input
                  type="text"
                  value={item.nombre || ""}
                  onChange={(e) => handleChange(item.id_mobiliario, "nombre", e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Disponibilidad:</label>
                <select
                  value={item.disponibilidad || "SUJETO A DISPONIBILIDAD"}
                  onChange={(e) => handleChange(item.id_mobiliario, "disponibilidad", e.target.value)}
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
                  value={item.descripcion || ""}
                  onChange={(e) => handleChange(item.id_mobiliario, "descripcion", e.target.value)}
                />
              </div>

              <div className="form-row">
                <div className="form-group half">
                  <label>Ideal para:</label>
                  <input
                    type="text"
                    value={item.capacidad_personas || ""}
                    onChange={(e) => handleChange(item.id_mobiliario, "capacidad_personas", e.target.value)}
                  />
                </div>

                <div className="form-group half">
                  <label>Precio extra</label>
                  <input
                    type="text"
                    value={item.precio_extra || ""}
                    onChange={(e) => handleChange(item.id_mobiliario, "precio_extra", e.target.value)}
                  />
                </div>
              </div>

              <input
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                ref={(el) => (editFileInputRef.current[item.id_mobiliario] = el)}
                onChange={(e) =>
                  handleImageUpload(e, (url) => handleChange(item.id_mobiliario, "imagen", url))
                }
              />

              <div className="card-actions">
                <button
                  className="btn-change-img"
                  onClick={() => editFileInputRef.current[item.id_mobiliario]?.click()}
                >
                  Cambiar Imagen
                </button>
                <button className="btn-delete-item" onClick={() => handleDelete(item.id_mobiliario)}>
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="add-button-container">
        <button className="btn-add-mobiliario" onClick={() => setModalAbierto(true)}>
          + Agregar mobiliario
        </button>
      </div>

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
                  onChange={(e) => setNuevoMobiliario({ ...nuevoMobiliario, nombre: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Disponibilidad:</label>
                <select
                  value={nuevoMobiliario.disponibilidad}
                  onChange={(e) => setNuevoMobiliario({ ...nuevoMobiliario, disponibilidad: e.target.value })}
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
                  onChange={(e) => setNuevoMobiliario({ ...nuevoMobiliario, descripcion: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group half">
                  <label>Ideal para:</label>
                  <input
                    type="text"
                    placeholder="Ej. 100 personas"
                    value={nuevoMobiliario.capacidad_personas}
                    onChange={(e) => setNuevoMobiliario({ ...nuevoMobiliario, capacidad_personas: e.target.value })}
                  />
                </div>

                <div className="form-group half">
                  <label>Precio extra</label>
                  <input
                    type="text"
                    placeholder="Ej. $800"
                    value={nuevoMobiliario.precio_extra}
                    onChange={(e) => setNuevoMobiliario({ ...nuevoMobiliario, precio_extra: e.target.value })}
                  />
                </div>
              </div>

              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={(e) =>
                  handleImageUpload(e, (url) => setNuevoMobiliario((prev) => ({ ...prev, imagen: file })))
                }
              />

              <div className="upload-section">
                <div className="upload-box" onClick={() => fileInputRef.current?.click()}>
                  <Upload size={22} color="#64748b" />
                  <span>Subir imagen</span>
                  <small>png, jpg (compresión automática)</small>
                </div>

                <div className="upload-preview-box">
                  <span className="preview-label">Vista previa</span>
                  <div
                    className="modal-preview-img"
                    style={{
                      backgroundImage: nuevoMobiliario.imagen instanceof File
                        ? `url(${URL.createObjectURL(nuevoMobiliario.imagen)})`
                        : "none",
                      backgroundColor: nuevoMobiliario.imagen
                        ? "transparent"
                        : "#f1f5f9"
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
              <button className="btn-modal-cancel" onClick={() => setModalAbierto(false)}>Cancelar</button>
              <button className="btn-modal-submit" onClick={handleAgregarNuevo}>Agregar mobiliario</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
