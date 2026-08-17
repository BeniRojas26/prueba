import { useState, useEffect, useRef } from "react";
import "./Cocteles.css";
import Sidebar from "../../../features/Sidebar/Sidebar";
import api from "../../../api/axios.js";
import { imageUrl } from "../../../api/config";
import {
  Wine,
  Check,
  FolderPlus,
  Plus,
  Pencil,
  Trash2,
  Search,
  UploadCloud,
  X,
} from "lucide-react";

export default function Cocteles() {
  const [activarMenu, setActivarMenu] = useState("cocteles");

  // ESTADOS DINÁMICOS
  const [cocteles, setCocteles] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [paquetes, setPaquetes] = useState([]);

  // Búsqueda y Filtro
  const [searchTerm, setSearchTerm] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("Todos");

  // Modales
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingCoctel, setEditingCoctel] = useState(null);
  const [editingCategoryId, setEditingCategoryId] = useState(null);

  // Formulario Coctel State
  const initialFormState = {
    nombre: "",
    categoria: "",
    estado: "Activo",
    descripcion: "",
    ingredientes: "",
    imagen: "",
    previewImagen: "",
    sabores: "",
    paquetes_ids: [],
  };
  const [formData, setFormData] = useState(initialFormState);

  // Formulario Categoría State
  const [catData, setCatData] = useState({
    nombre: "",
    estado: "Activo",
  });

  const addModalRef = useRef(null);
  const catModalRef = useRef(null);

  // CARGAR DATOS DESDE EL BACKEND
  const cargarDatos = async () => {
    try {
      const [resCocteles, resCategorias, resPaquetes] = await Promise.all([
        api.get("/cocteles"),
        api.get("/categorias"),
        api.get("/paquetes"),
      ]);

      const normalizeList = (data) => {
        if (Array.isArray(data)) return data;
        if (Array.isArray(data?.data)) return data.data;
        return [];
      };

      const listaPaquetes = normalizeList(resPaquetes.data);
      setCocteles(normalizeList(resCocteles.data));
      setCategorias(normalizeList(resCategorias.data));
      setPaquetes(listaPaquetes);

      // Si es la primera carga y estamos en el estado inicial de agregar, podemos preseleccionar por defecto todos los IDs de paquetes
      if (listaPaquetes.length > 0 && formData.paquetes_ids.length === 0 && !showAddModal && !showEditModal) {
        initialFormState.paquetes_ids = listaPaquetes.map((p) => Number(p.id_paquete));
      }
    } catch (error) {
      console.error("Error al cargar datos:", error);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    if (showAddModal && addModalRef.current) {
      addModalRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [showAddModal]);

  useEffect(() => {
    if (showCatModal && catModalRef.current) {
      catModalRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [showCatModal]);

  const handleOpenAddModal = () => {
    const todosLosIds = paquetes.map((p) => Number(p.id_paquete));
    setFormData({
      ...initialFormState,
      categoria: categorias[0]?.nombre || "",
      paquetes_ids: todosLosIds, // Por defecto se seleccionan todos los paquetes
    });
    setShowAddModal(true);
  };

  const handleOpenCatModal = () => {
    setCatData({ nombre: "", estado: "Activo" });
    setEditingCategoryId(null);
    setShowCatModal(true);
  };

  // MANEJADOR DE CHECKBOX BLINDADO PARA id_paquete
  const handlePaqueteCheck = (idPaquete) => {
    const idNum = Number(idPaquete);
    setFormData((prev) => {
      const currentIds = Array.isArray(prev.paquetes_ids) ? prev.paquetes_ids.map(Number) : [];
      const yaExiste = currentIds.includes(idNum);

      const nuevosIds = yaExiste
        ? currentIds.filter((id) => id !== idNum)
        : [...currentIds, idNum];

      return {
        ...prev,
        paquetes_ids: [...new Set(nuevosIds)],
      };
    });
  };

  useEffect(() => {
    return () => {
      if (formData.previewImagen && formData.previewImagen.startsWith("blob:")) {
        URL.revokeObjectURL(formData.previewImagen);
      }
    };
  }, [formData.previewImagen]);

  // MANEJADORES DE IMAGEN
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("Selecciona una imagen PNG, JPG/JPEG o WEBP.");
      e.target.value = "";
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      alert("La imagen no puede superar 4 MB.");
      e.target.value = "";
      return;
    }

    const preview = URL.createObjectURL(file);

    setFormData((prev) => ({
      ...prev,
      imagen: file,
      previewImagen: preview,
    }));
  };

  // ABRIR MODAL EDITAR CON MAPEO SEGURO
  const handleOpenEdit = (coctel) => {
    setEditingCoctel(coctel);

    let formattedIds = [];
    if (Array.isArray(coctel.paquetes_ids) && coctel.paquetes_ids.length > 0) {
      formattedIds = coctel.paquetes_ids.map(Number);
    } else {
      // Si por alguna razón no trae paquetes guardados, por defecto marcamos todos
      formattedIds = paquetes.map((p) => Number(p.id_paquete));
    }

    setFormData({
      nombre: coctel.nombre || "",
      categoria: coctel.categoria || "",
      estado: coctel.estado || "Activo",
      descripcion: coctel.descripcion || "",
      ingredientes: coctel.ingredientes || "",
      imagen: coctel.imagen || "",
      previewImagen: coctel.imagen || "",
      sabores: coctel.sabores || "",
      paquetes_ids: [...new Set(formattedIds)],
    });
    setShowEditModal(true);
  };

  // AGREGAR COCTEL
  const handleAddCoctel = async (e) => {
    e.preventDefault();

    if (!formData.nombre.trim()) {
      alert("Por favor ingresa el nombre del cóctel");
      return;
    }

    try {
      const data = {
        nombre: formData.nombre.toUpperCase(),
        descripcion: formData.descripcion,
        ingredientes: formData.ingredientes,
        categoria: formData.categoria,
        estado: formData.estado,
        sabores: formData.sabores,
        paquetes_ids: formData.paquetes_ids,
      };

      if (formData.imagen instanceof File) {
        const form = new FormData();
        Object.entries(data).forEach(([key, value]) => {
          form.append(key, key === "paquetes_ids" ? JSON.stringify(value) : value);
        });
        form.append("imagen", formData.imagen);
        await api.post("/cocteles", form);
      } else {
        await api.post("/cocteles", data);
      }

      setShowAddModal(false);
      setFormData(initialFormState);
      cargarDatos();
    } catch (error) {
      console.error("Error al crear cóctel:", error);
      alert(error.response?.data?.mensaje || "Error al guardar el cóctel en el servidor");
    }
  };

  // GUARDAR EDICIÓN
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        nombre: formData.nombre.toUpperCase(),
        descripcion: formData.descripcion,
        ingredientes: formData.ingredientes,
        categoria: formData.categoria,
        estado: formData.estado,
        sabores: formData.sabores,
        paquetes_ids: formData.paquetes_ids,
      };

      if (formData.imagen instanceof File) {
        const form = new FormData();
        Object.entries(data).forEach(([key, value]) => {
          form.append(key, key === "paquetes_ids" ? JSON.stringify(value) : value);
        });
        form.append("imagen", formData.imagen);

        await api.put(`/cocteles/${editingCoctel.id}`, form);
      } else {
        await api.put(`/cocteles/${editingCoctel.id}`, data);
      }

      setShowEditModal(false);
      setFormData(initialFormState);
      setEditingCoctel(null);
      cargarDatos();
    } catch (error) {
      console.error("Error al actualizar cóctel:", error);
      alert(error.response?.data?.mensaje || "Error al actualizar el cóctel");
    }
  };

  // ELIMINAR COCTEL
  const handleDelete = async (id) => {
    if (window.confirm("¿Deseas eliminar este cóctel?")) {
      try {
        await api.delete(`/cocteles/${id}`);
        cargarDatos();
      } catch (error) {
        console.error("Error al eliminar cóctel:", error);
        alert("Error al eliminar el cóctel");
      }
    }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!catData.nombre.trim()) {
      alert("Ingresa el nombre de la categoría");
      return;
    }

    try {
      const data = {
        nombre: catData.nombre.trim(),
        estado: catData.estado,
      };

      if (editingCategoryId) {
        await api.put(`/categorias/${editingCategoryId}`, data);
      } else {
        await api.post("/categorias", data);
      }

      setCatData({ nombre: "", estado: "Activo" });
      setEditingCategoryId(null);
      cargarDatos();
    } catch (error) {
      console.error("Error al guardar categoría:", error);
      alert(error.response?.data?.mensaje || "Error al guardar la categoría");
    }
  };

  const handleEditCategory = (categoria) => {
    setEditingCategoryId(categoria.id_categoria || categoria.id);
    setCatData({
      nombre: categoria.nombre || "",
      estado: categoria.estado || "Activo",
    });
  };

  const handleDeleteCategory = async (categoria) => {
    const id = categoria.id_categoria || categoria.id;
    if (!window.confirm(`¿Eliminar la categoría "${categoria.nombre}"?`)) return;

    try {
      await api.delete(`/categorias/${id}`);
      if (editingCategoryId === id) {
        setEditingCategoryId(null);
        setCatData({ nombre: "", estado: "Activo" });
      }
      cargarDatos();
    } catch (error) {
      console.error("Error al eliminar categoría:", error);
      alert(error.response?.data?.mensaje || "No se pudo eliminar la categoría");
    }
  };

  // FUNCIÓN AUXILIAR PARA OBTENER LA CLASE DE COLOR SEGÚN EL NOMBRE DEL PAQUETE
  const getBadgeClass = (nombre) => {
    const n = (nombre || "").toLowerCase();
    if (n.includes("básico") || n.includes("basico")) return "badge-basic";
    if (n.includes("medium") || n.includes("medio")) return "badge-medium";
    if (n.includes("premium")) return "badge-premium";
    if (n.includes("diamante") || n.includes("diamond")) return "badge-diamante";
    return "badge-basic";
  };

  // FILTRADO DINÁMICO
  const filteredCocteles = cocteles.filter((item) => {
    const nombreCoctel = item.nombre || "";
    const matchesSearch = nombreCoctel
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoriaFiltro === "Todos" || item.categoria === categoriaFiltro;
    return matchesSearch && matchesCategory;
  });

  const totalCocteles = cocteles.length;
  const coctelesActivos = cocteles.filter((c) => {
    const estado = String(c.estado ?? "").trim().toLowerCase();
    return estado === "activo" || estado === "1" || c.estado === true;
  }).length;
  const totalCategorias = categorias.length;

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />

      <div className="cocteles-main-content">
        <header className="cocteles-header">
          <div>
            <h1>Cocteles</h1>
            <p className="subtitle">Gestión del catálogo de cocteles</p>
          </div>
          <div className="top-actions">
            <button className="btn-dark" onClick={handleOpenAddModal}>
              <Plus size={15} /> Agregar Coctel
            </button>
            <button className="btn-dark" onClick={handleOpenCatModal}>
              <FolderPlus size={15} /> Agregar Categoria
            </button>
          </div>
        </header>

        <div className="kpis-row">
          <div className="kpi-box">
            <div className="kpi-icon-wrapper">
              <Wine size={22} />
            </div>
            <div>
              <span className="kpi-number">{totalCocteles}</span>
              <span className="kpi-label">Total de Cocteles</span>
            </div>
          </div>

          <div className="kpi-box">
            <div className="kpi-icon-wrapper">
              <Check size={22} />
            </div>
            <div>
              <span className="kpi-number">{coctelesActivos}</span>
              <span className="kpi-label">Cocteles Activos</span>
            </div>
          </div>

          <div className="kpi-box">
            <div className="kpi-icon-wrapper">
              <Wine size={22} />
            </div>
            <div>
              <span className="kpi-number">{totalCategorias}</span>
              <span className="kpi-label">Categorias</span>
            </div>
          </div>
        </div>

        <div className="search-filter-bar">
          <div className="search-input-wrapper-coctel">
            <Search className="search-icon-c" size={17} />
            <input
              type="text"
              placeholder="Buscar coctel..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="coctel-search-input"
            />
          </div>
          <select
            value={categoriaFiltro}
            onChange={(e) => setCategoriaFiltro(e.target.value)}
            className="category-select"
          >
            <option value="Todos">Todas las categorías</option>
            {categorias.map((cat) => (
              <option key={cat.id || cat.id_categoria} value={cat.nombre}>
                {cat.nombre}
              </option>
            ))}
          </select>
        </div>

        {filteredCocteles.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#a1a1aa" }}>
            <p>No hay cócteles registrados aún.</p>
          </div>
        ) : (
          <div className="cocteles-grid">
            {filteredCocteles.map((coctel) => (
              <div key={coctel.id} className="coctel-card">
                <div className="card-top-icons">
                  <button
                    className="icon-btn edit-btn"
                    onClick={() => handleOpenEdit(coctel)}
                    title="Editar"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    className="icon-btn delete-btn"
                    onClick={() => handleDelete(coctel.id)}
                    title="Eliminar"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="coctel-img-wrapper">
                  {coctel.imagen ? (
                    <img src={imageUrl(coctel.imagen)} alt={coctel.nombre} />
                  ) : (
                    <Wine size={48} color="#d4d4d8" />
                  )}
                </div>

                <div className="coctel-card-body">
                  <p className="coctel-ingredients-text">
                    {coctel.ingredientes}
                  </p>
                  <h2 className="coctel-title">{coctel.nombre}</h2>
                  <p className="coctel-description">{coctel.descripcion}</p>
                  {coctel.sabores && (
                    <p
                      style={{
                        fontSize: "11px",
                        color: "#d97706",
                        marginTop: "4px",
                      }}
                    >
                      <strong>Sabores:</strong> {coctel.sabores}
                    </p>
                  )}

                  {/* ETIQUETAS DE PAQUETES ESTILO PASTILLA CON SUS RESPECTIVOS COLORES */}
                  {Array.isArray(coctel.paquetes_ids) && coctel.paquetes_ids.length > 0 && (
                    <div className="coctel-paquetes-badges">
                      {coctel.paquetes_ids.map((idPkg) => {
                        const paqueteEncontrado = paquetes.find(
                          (p) => Number(p.id_paquete) === Number(idPkg)
                        );
                        if (!paqueteEncontrado) return null;
                        
                        return (
                          <span
                            key={idPkg}
                            className="paquete-badge"
                            style={{
                              backgroundColor: paqueteEncontrado.color || "#ffffff",
                            }}
                          >
                            {paqueteEncontrado.nombre_paquete}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MODAL: AGREGAR COCTEL */}
        {showAddModal && (
          <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
            <div
              className="modal-content coctel-modal"
              ref={addModalRef}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header-flex">
                <div>
                  <h2>Agregar Coctel</h2>
                  <p className="modal-sub">
                    Completa la información para agregar un nuevo coctel
                  </p>
                </div>
                <button
                  className="close-x-btn"
                  onClick={() => setShowAddModal(false)}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="form-row-3">
                <div className="f-group">
                  <label>Nombre del coctel</label>
                  <input
                    type="text"
                    placeholder="Ej. BERRY FUSSION"
                    value={formData.nombre}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        nombre: e.target.value.toUpperCase(),
                      })
                    }
                  />
                </div>
                <div className="f-group">
                  <label>Categoria</label>
                  <select
                    value={formData.categoria}
                    onChange={(e) =>
                      setFormData({ ...formData, categoria: e.target.value })
                    }
                  >
                    {categorias.length === 0 ? (
                      <option value="">Sin categorías</option>
                    ) : (
                      categorias.map((cat) => (
                        <option
                          key={cat.id || cat.id_categoria}
                          value={cat.nombre}
                        >
                          {cat.nombre}
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div className="f-group">
                  <label>Estado</label>
                  <select
                    value={formData.estado}
                    onChange={(e) =>
                      setFormData({ ...formData, estado: e.target.value })
                    }
                  >
                    <option value="Activo">Activo</option>
                    <option value="Inactivo">Inactivo</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="f-group">
                  <label>Imagen del coctel</label>
                  <label className="upload-box" style={{ cursor: "pointer" }}>
                    <UploadCloud size={24} color="#64748b" />
                    <p>Subir imagen (PNG, JPG, WEBP; máximo 4 MB)</p>
                    <input
                      type="file"
                    accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageUpload}
                      style={{ display: "none" }}
                    />
                  </label>
                </div>
                <div className="f-group">
                  <label>Vista previa</label>
                  <div className="preview-box">
                    {formData.previewImagen ? (
                      <img src={imageUrl(formData.previewImagen)} alt="Preview" />
                    ) : (
                      <span style={{ fontSize: "11px", color: "#a1a1aa" }}>
                        Sin imagen
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="f-group">
                <label>Descripción del coctel</label>
                <textarea
                  placeholder="Ej. Infusión botánica de ginebra con pétalos de rosa..."
                  rows="2"
                  value={formData.descripcion}
                  onChange={(e) =>
                    setFormData({ ...formData, descripcion: e.target.value })
                  }
                ></textarea>
              </div>

              <div className="f-group">
                <label>Ingredientes</label>
                <input
                  type="text"
                  placeholder="Ej. GINEBRA, FRUTOS ROJOS, AGUA TÓNICA"
                  value={formData.ingredientes}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      ingredientes: e.target.value.toUpperCase(),
                    })
                  }
                />
              </div>

              <div className="f-group">
                <label>Sabores (Opcional - Separados por comas)</label>
                <input
                  type="text"
                  placeholder="Ej. MANGO, FRESA, TAMARINDO, MARACUYÁ"
                  value={formData.sabores}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      sabores: e.target.value.toUpperCase(),
                    })
                  }
                />
              </div>

              <div className="f-group">
                <label>Disponible en los siguientes paquetes:</label>
                {paquetes.length === 0 ? (
                  <p style={{ fontSize: "12px", color: "#a1a1aa" }}>
                    No hay paquetes creados aún.
                  </p>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      gap: "15px",
                      flexWrap: "wrap",
                      marginTop: "6px",
                    }}
                  >
                    {paquetes.map((pkg) => {
                      const paqueteId = Number(pkg.id_paquete);
                      return (
                        <label
                          key={pkg.id_paquete}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            cursor: "pointer",
                            fontSize: "13px",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={formData.paquetes_ids.includes(paqueteId)}
                            onChange={() => handlePaqueteCheck(paqueteId)}
                          />
                          {pkg.nombre_paquete?.toUpperCase()}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="modal-buttons">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="btn-save"
                  onClick={handleAddCoctel}
                >
                  Agregar coctel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: EDITAR COCTEL */}
        {showEditModal && (
          <div className="modal-backdrop" onClick={() => setShowEditModal(false)}>
            <div
              className="modal-content coctel-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header-flex">
                <div>
                  <h2>Editar Coctel</h2>
                  <p className="modal-sub">
                    Completa la información para editar un coctel
                  </p>
                </div>
                <button
                  className="close-x-btn"
                  onClick={() => setShowEditModal(false)}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="form-row-3">
                <div className="f-group">
                  <label>Nombre del coctel</label>
                  <input
                    type="text"
                    value={formData.nombre}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        nombre: e.target.value.toUpperCase(),
                      })
                    }
                  />
                </div>
                <div className="f-group">
                  <label>Categoria</label>
                  <select
                    value={formData.categoria}
                    onChange={(e) =>
                      setFormData({ ...formData, categoria: e.target.value })
                    }
                  >
                    {categorias.map((cat) => (
                      <option
                        key={cat.id || cat.id_categoria}
                        value={cat.nombre}
                      >
                        {cat.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="f-group">
                  <label>Estado</label>
                  <select
                    value={formData.estado}
                    onChange={(e) =>
                      setFormData({ ...formData, estado: e.target.value })
                    }
                  >
                    <option value="Activo">Activo</option>
                    <option value="Inactivo">Inactivo</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="f-group">
                  <label>Imagen del coctel</label>
                  <label className="upload-box" style={{ cursor: "pointer" }}>
                    <UploadCloud size={24} color="#64748b" />
                    <p>Cambiar imagen</p>
                    <input
                      type="file"
                    accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageUpload}
                      style={{ display: "none" }}
                    />
                  </label>
                </div>
                <div className="f-group">
                  <label>Vista previa</label>
                  <div className="preview-box">
                    {formData.previewImagen ? (
                      <img src={imageUrl(formData.previewImagen)} alt="Preview" />
                    ) : (
                      <span style={{ fontSize: "11px", color: "#a1a1aa" }}>
                        Sin imagen
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="f-group">
                <label>Descripción del coctel</label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) =>
                    setFormData({ ...formData, descripcion: e.target.value })
                  }
                  rows="2"
                ></textarea>
              </div>

              <div className="f-group">
                <label>Ingredientes</label>
                <input
                  type="text"
                  value={formData.ingredientes}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      ingredientes: e.target.value.toUpperCase(),
                    })
                  }
                />
              </div>

              <div className="f-group">
                <label>Sabores (Opcional - Separados por comas)</label>
                <input
                  type="text"
                  placeholder="Ej. MANGO, FRESA, TAMARINDO, MARACUYÁ"
                  value={formData.sabores}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      sabores: e.target.value.toUpperCase(),
                    })
                  }
                />
              </div>

              <div className="f-group">
                <label>Disponible en los siguientes paquetes:</label>
                {paquetes.length === 0 ? (
                  <p style={{ fontSize: "12px", color: "#a1a1aa" }}>
                    No hay paquetes creados aún.
                  </p>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      gap: "15px",
                      flexWrap: "wrap",
                      marginTop: "6px",
                    }}
                  >
                    {paquetes.map((pkg) => {
                      const paqueteId = Number(pkg.id_paquete);
                      return (
                        <label
                          key={pkg.id_paquete}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            cursor: "pointer",
                            fontSize: "13px",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={formData.paquetes_ids.includes(paqueteId)}
                            onChange={() => handlePaqueteCheck(paqueteId)}
                          />
                          {pkg.nombre_paquete?.toUpperCase()}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="modal-buttons">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="btn-save"
                  onClick={handleSaveEdit}
                >
                  Guardar Cambios
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: AGREGAR CATEGORÍA */}
        {showCatModal && (
          <div className="modal-backdrop" onClick={() => setShowCatModal(false)}>
            <div
              className="modal-content categoria-modal"
              ref={catModalRef}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header-flex">
                <div>
                  <h2>{editingCategoryId ? "Editar Categoría" : "Administrar Categorías"}</h2>
                  <p className="modal-sub">
                    Completa la información para agregar una nueva categoria
                  </p>
                </div>
                <button
                  className="close-x-btn"
                  onClick={() => setShowCatModal(false)}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="categoria-form-row">
                <div className="f-group">
                  <label>Nombre de la categoria</label>
                  <input
                    type="text"
                    placeholder="Ej. Tequila"
                    value={catData.nombre}
                    onChange={(e) =>
                      setCatData({ ...catData, nombre: e.target.value })
                    }
                  />
                </div>
                <div className="f-group">
                  <label>Estado</label>
                  <select
                    value={catData.estado}
                    onChange={(e) =>
                      setCatData({ ...catData, estado: e.target.value })
                    }
                  >
                    <option value="Activo">Activo</option>
                    <option value="Inactivo">Inactivo</option>
                  </select>
                </div>
              </div>

              <div className="modal-buttons">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowCatModal(false)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="btn-save"
                  onClick={handleSaveCategory}
                >
                  {editingCategoryId ? "Guardar cambios" : "Agregar categoría"}
                </button>
              </div>

              <div className="categories-manager">
                <h3>Categorías existentes</h3>
                {categorias.length === 0 ? (
                  <p className="categories-empty">Aún no hay categorías.</p>
                ) : (
                  <div className="categories-list">
                    {categorias.map((categoria) => {
                      const id = categoria.id_categoria || categoria.id;
                      return (
                        <div className="category-row" key={id}>
                          <div>
                            <strong>{categoria.nombre}</strong>
                            <span>{categoria.estado || "Activo"}</span>
                          </div>
                          <div className="category-row-actions">
                            <button type="button" className="icon-btn edit-btn" onClick={() => handleEditCategory(categoria)} title="Editar categoría">
                              <Pencil size={15} />
                            </button>
                            <button type="button" className="icon-btn delete-btn" onClick={() => handleDeleteCategory(categoria)} title="Eliminar categoría">
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
