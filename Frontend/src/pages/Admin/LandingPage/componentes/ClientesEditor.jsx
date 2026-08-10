import { useState, useRef, useEffect } from "react";
import "./ClientesEditor.css";
import { Trash2, Upload, ArrowLeft, Image as ImageIcon } from "lucide-react";
import api from "../../../../api/axios.js";

export default function ClientesDestacadosEditor({
  onBack,
  clientesData = [],
  onSave
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchClientes();
  }, []);

  const fetchClientes = async () => {
    try {
      setLoading(true);

      const response = await api.get("/api/landing/clientes");

      const data = Array.isArray(response?.data)
        ? response.data
        : [];

      setItems(data);
    } catch (error) {
      console.error("Error al cargar clientes:", error);
      setMessage("No se pudieron cargar los clientes.");
    } finally {
      setLoading(false);
    }
  };

  const [modalAbierto, setModalAbierto] = useState(false);
  const [nuevoCliente, setNuevoCliente] = useState({
    titulo: "",
    imagen: "",
  });

  // Referencias para cargar archivos
  const fileInputRef = useRef(null);
  const editFileInputRef = useRef({});

  // Manejo de carga de imágenes a Base64
  const handleImageUpload = (e, callback) => {
  const file = e.target.files[0];

  if (!file) return;

  if (file.size > 5 * 1024 * 1024) {
    alert("La imagen excede los 5MB permitidos.");
    return;
  }

  const reader = new FileReader();

  reader.onload = (event) => {
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement("canvas");

      const MAX_WIDTH = 800;
      const scaleFactor = MAX_WIDTH / img.width;

      if (scaleFactor < 1) {
        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scaleFactor;
      } else {
        canvas.width = img.width;
        canvas.height = img.height;
      }

      const ctx = canvas.getContext("2d");

      ctx.drawImage(
        img,
        0,
        0,
        canvas.width,
        canvas.height
      );

      const compressedBase64 = canvas.toDataURL(
        "image/jpeg",
        0.7
      );

      callback(compressedBase64);
    };

    img.src = event.target.result;
  };

  reader.readAsDataURL(file);
};

  const handleTituloChange = (id, valor) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, titulo: valor } : item))
    );
  };

  const handleCambiarImagen = (id, nuevaUrl) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, imagen: nuevaUrl } : item))
    );
  };

  const handleDelete = async (id) => {
  try {
    await api.delete(`/api/landing/clientes/${id}`);

    setItems((prev) => prev.filter((item) => item.id !== id));

    setMessage("Cliente eliminado.");
  } catch (error) {
    console.error("Error al eliminar cliente:", error);
    setMessage("No se pudo eliminar el cliente.");
  }
};

const handleGuardarCambios = async () => {
  try {
    setLoading(true);

    await Promise.all(
      items.map((item) =>
        api.put(`/api/landing/clientes/${item.id}`, {
          titulo: item.titulo,
          imagen: item.imagen || null,
        })
      )
    );

    setMessage("Cambios guardados correctamente.");
  } catch (error) {
    console.error("Error al guardar cambios:", error);
    setMessage("No se pudieron guardar los cambios.");
  } finally {
    setLoading(false);
  }
};

  const handleAgregarNuevo = async () => {
  if (!nuevoCliente.titulo.trim()) {
    setMessage("Escribe el nombre del cliente.");
    return;
  }

  try {
    const response = await api.post("/api/landing/clientes", {
      titulo: nuevoCliente.titulo.toUpperCase(),
      imagen: nuevoCliente.imagen || null,
    });

    const created = response?.data?.data;

    if (created) {
      setItems((prev) => [created, ...prev]);
    }

    setNuevoCliente({
      titulo: "",
      imagen: "",
    });

    setModalAbierto(false);
    setMessage("Cliente creado correctamente.");
  } catch (error) {
    console.error("Error al crear cliente:", error);
    setMessage("No se pudo guardar el cliente.");
  }
};

  return (
    <div className="clientes-editor-container">
      {/* HEADER DE NAVEGACIÓN */}
      <header className="editor-header">
        <div className="header-left">
          <button className="btn-back" onClick={onBack}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1>Clientes destacados</h1>
            <p className="subtitle">Edita las fotos de tus clientes destacados.</p>
          </div>
        </div>

        <div className="header-actions">
          <button className="btn-cancel" onClick={onBack}>
            Cancelar
          </button>
          <button className="btn-save-main" onClick={handleGuardarCambios}>
            Guardar cambios
          </button>
        </div>
      </header>

      {message && <div className="success-banner-msg">{message}</div>}

      {/* CONTENEDOR TIPO TABLA / LISTA */}
      <div className="clientes-card-wrapper">
        <div className="clientes-table-header">
          <span className="col-img">Imagen</span>
          <span className="col-title">Título</span>
          <span className="col-actions">Acciones</span>
        </div>

        <div className="clientes-list">
          {loading ? (
            <div className="empty-state-card">Cargando clientes...</div>
          ) : items.length === 0 ? (
            <div className="empty-state-card">No hay clientes registrados.</div>
          ) : items.map((item) => (
            <div key={item.id} className="cliente-row">
              {/* IMAGEN DEL CLIENTE */}
              <div className="col-img">
                <div
                  className="cliente-img-thumb"
                  style={{ backgroundImage: `url(${item.imagen})` }}
                ></div>
              </div>

              {/* TÍTULO EDITABLE */}
              <div className="col-title">
                <input
                  type="text"
                  className="input-cliente-title"
                  value={item.titulo}
                  onChange={(e) => handleTituloChange(item.id, e.target.value)}
                  placeholder="Nombre del cliente"
                />
              </div>

              {/* INPUT OCULTO PARA CAMBIAR FOTO */}
              <input
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                ref={(el) => (editFileInputRef.current[item.id] = el)}
                onChange={(e) =>
                  handleImageUpload(e, (url) => handleCambiarImagen(item.id, url))
                }
              />

              {/* ACCIONES DE LA FILA */}
              <div className="col-actions">
                <button
                  className="btn-action-icon"
                  onClick={() => handleDelete(item.id)}
                  title="Eliminar cliente"
                >
                  <Trash2 size={18} />
                </button>
                <button
                  className="btn-action-icon"
                  onClick={() => editFileInputRef.current[item.id]?.click()}
                  title="Cambiar imagen"
                >
                  <ImageIcon size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BOTÓN INFERIOR DE AGREGAR */}
      <div className="add-button-container">
        <button className="btn-add-cliente" onClick={() => setModalAbierto(true)}>
          + Agregar cliente
        </button>
      </div>

      {/* MODAL AGREGAR CLIENTE DESTACADO */}
      {modalAbierto && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>← Agregar cliente destacado</h2>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>Título:</label>
                <input
                  type="text"
                  placeholder="Ej. DOLCE & GABBANA"
                  value={nuevoCliente.titulo}
                  onChange={(e) =>
                    setNuevoCliente({ ...nuevoCliente, titulo: e.target.value })
                  }
                />
              </div>

              {/* INPUT OCULTO PARA ARCHIVO */}
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={(e) =>
                  handleImageUpload(e, (url) =>
                    setNuevoCliente((prev) => ({ ...prev, imagen: url }))
                  )
                }
              />

              <div className="upload-section">
                <div
                  className="upload-box"
                  onClick={() => fileInputRef.current && fileInputRef.current.click()}
                >
                  <Upload size={22} color="#64748b" />
                  <span>Subir imagen</span>
                  <small>png, jpg (max 5MB)</small>
                </div>

                <div className="upload-preview-box">
                  <span className="preview-label">Vista previa</span>
                  <div
                    className="modal-preview-img"
                    style={{
                      backgroundImage: nuevoCliente.imagen
                        ? `url(${nuevoCliente.imagen})`
                        : "none",
                      backgroundColor: nuevoCliente.imagen ? "transparent" : "#f1f5f9",
                    }}
                  >
                    {!nuevoCliente.imagen && (
                      <span className="no-img-text">Sin imagen</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="btn-modal-cancel"
                onClick={() => {
                  setModalAbierto(false);
                  setNuevoCliente({ titulo: "", imagen: "" });
                }}
              >
                Cancelar
              </button>

              <button className="btn-modal-submit" onClick={handleAgregarNuevo}>
                Agregar cliente
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
