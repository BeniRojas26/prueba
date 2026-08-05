import React, { useState, useEffect, useRef } from "react";
import "./Cocteles.css";
import Sidebar from "../../../features/Sidebar/Sidebar";
import api from "../../../api/axios.js";
import { 
  Wine, 
  Check, 
  FolderPlus, 
  Plus, 
  Pencil, 
  Trash2, 
  Search, 
  UploadCloud, 
  X 
} from "lucide-react";

export default function Cocteles() {
  const [activarMenu, setActivarMenu] = useState("cocteles");

  // ESTADOS DINÁMICOS
  const [cocteles, setCocteles] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [paquetes, setPaquetes] = useState([]); // <-- NUEVO: Lista de paquetes

  // Búsqueda y Filtro
  const [searchTerm, setSearchTerm] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("Todos");

  // Modales
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingCoctel, setEditingCoctel] = useState(null);

  // Formulario Coctel State (Añadidos sabores y paquetes_ids)
  const initialFormState = {
    nombre: "",
    categoria: "",
    estado: "Activo",
    descripcion: "",
    ingredientes: "",
    imagen: "",
    sabores: "",         // <-- NUEVO
    paquetes_ids: [],    // <-- NUEVO (Guarda array de IDs ej: [1, 3])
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
        api.get("/paquetes") // <-- Carga de paquetes dinámicos
      ]);

      const normalizeList = (data) => {
        if (Array.isArray(data)) return data;
        if (Array.isArray(data?.data)) return data.data;
        return [];
      };

      setCocteles(normalizeList(resCocteles.data));
      setCategorias(normalizeList(resCategorias.data));
      setPaquetes(normalizeList(resPaquetes.data));
    } catch (error) {
      console.error("Error al cargar datos:", error);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    if (showAddModal && addModalRef.current) {
      addModalRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [showAddModal]);

  useEffect(() => {
    if (showCatModal && catModalRef.current) {
      catModalRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [showCatModal]);

  const handleOpenAddModal = () => {
    setFormData({
      ...initialFormState,
      categoria: categorias[0]?.nombre || "",
    });
    setShowAddModal(true);
  };

  const handleOpenCatModal = () => {
    setCatData({ nombre: "", estado: "Activo" });
    setShowCatModal(true);
  };

  // MANEJADORES DE CHECKBOX DE PAQUETES
  const handlePaqueteCheck = (paqueteId) => {
    setFormData((prev) => {
      const yaExiste = prev.paquetes_ids.includes(paqueteId);
      return {
        ...prev,
        paquetes_ids: yaExiste
          ? prev.paquetes_ids.filter((id) => id !== paqueteId)
          : [...prev.paquetes_ids, paqueteId],
      };
    });
  };

  // MANEJADORES DE IMAGEN
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setFormData((prev) => ({ ...prev, imagen: imageUrl }));
    }
  };

  // ABRIR MODAL EDITAR
  const handleOpenEdit = (coctel) => {
    setEditingCoctel(coctel);
    setFormData({
      nombre: coctel.nombre || "",
      categoria: coctel.categoria || "",
      estado: coctel.estado || "Activo",
      descripcion: coctel.descripcion || "",
      ingredientes: coctel.ingredientes || "",
      imagen: coctel.imagen || "",
      sabores: coctel.sabores || "",
      paquetes_ids: coctel.paquetes_ids || coctel.paquetes?.map(p => p.id) || [],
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
      const nuevoCoctelPayload = {
        nombre: formData.nombre.toUpperCase(),
        descripcion: formData.descripcion,
        ingredientes: formData.ingredientes,
        categoria: formData.categoria || (categorias[0]?.nombre || "General"),
        imagen: formData.imagen,
        estado: formData.estado,
        sabores: formData.sabores,           // <-- Se envía al backend
        paquetes_ids: formData.paquetes_ids, // <-- Se envía al backend
      };

      await api.post("/cocteles", nuevoCoctelPayload);
      setShowAddModal(false);
      setFormData(initialFormState);
      cargarDatos();
    } catch (error) {
      console.error("Error al crear cóctel:", error);
      alert("Error al guardar el cóctel en el servidor");
    }
  };

  // GUARDAR EDICIÓN
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const editPayload = {
        nombre: formData.nombre.toUpperCase(),
        descripcion: formData.descripcion,
        ingredientes: formData.ingredientes,
        categoria: formData.categoria,
        imagen: formData.imagen,
        estado: formData.estado,
        sabores: formData.sabores,           // <-- Se envía al backend
        paquetes_ids: formData.paquetes_ids, // <-- Se envía al backend
      };

      await api.put(`/cocteles/${editingCoctel.id}`, editPayload);
      setShowEditModal(false);
      setFormData(initialFormState);
      setEditingCoctel(null);
      cargarDatos();
    } catch (error) {
      console.error("Error al actualizar cóctel:", error);
      alert("Error al actualizar el cóctel");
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

  // AGREGAR CATEGORÍA
  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!catData.nombre.trim()) {
      alert("Ingresa el nombre de la categoría");
      return;
    }

    try {
      await api.post("/categorias", {
        nombre: catData.nombre.trim(),
        estado: catData.estado,
      });
      setShowCatModal(false);
      setCatData({ nombre: "", estado: "Activo" });
      cargarDatos();
    } catch (error) {
      console.error("Error al crear categoría:", error);
      alert("Error al crear la categoría");
    }
  };

  // FILTRADO DINÁMICO
  const filteredCocteles = cocteles.filter((item) => {
    const nombreCoctel = item.nombre || "";
    const matchesSearch = nombreCoctel.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoriaFiltro === "Todos" || item.categoria === categoriaFiltro;
    return matchesSearch && matchesCategory;
  });

  // CÁLCULO DE KPIS REALES
  const totalCocteles = cocteles.length;
  const coctelesActivos = cocteles.filter((c) => c.estado === "Activo").length;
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
                    <img src={coctel.imagen} alt={coctel.nombre} />
                  ) : (
                    <Wine size={48} color="#d4d4d8" />
                  )}
                </div>

                <div className="coctel-card-body">
                  <p className="coctel-ingredients-text">{coctel.ingredientes}</p>
                  <h2 className="coctel-title">{coctel.nombre}</h2>
                  <p className="coctel-description">{coctel.descripcion}</p>
                  {coctel.sabores && (
                    <p style={{ fontSize: "11px", color: "#d97706", marginTop: "4px" }}>
                      <strong>Sabores:</strong> {coctel.sabores}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MODAL: AGREGAR COCTEL */}
        {showAddModal && (
          <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
            <div className="modal-content coctel-modal" ref={addModalRef} onClick={(e) => e.stopPropagation()}>
              <div className="modal-header-flex">
                <div>
                  <h2>Agregar Coctel</h2>
                  <p className="modal-sub">
                    Completa la información para agregar un nuevo coctel
                  </p>
                </div>
                <button className="close-x-btn" onClick={() => setShowAddModal(false)}>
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
                      setFormData({ ...formData, nombre: e.target.value.toUpperCase() })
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
                        <option key={cat.id || cat.id_categoria} value={cat.nombre}>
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
                    <p>Subir imagen (PNG, JPG max 5MB)</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ display: "none" }}
                    />
                  </label>
                </div>
                <div className="f-group">
                  <label>Vista previa</label>
                  <div className="preview-box">
                    {formData.imagen ? (
                      <img src={formData.imagen} alt="Preview" />
                    ) : (
                      <span style={{ fontSize: "11px", color: "#a1a1aa" }}>Sin imagen</span>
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
                    setFormData({ ...formData, ingredientes: e.target.value.toUpperCase() })
                  }
                />
              </div>

              {/* NUEVO CAMPO: SABORES */}
              <div className="f-group">
                <label>Sabores (Opcional - Separados por comas)</label>
                <input
                  type="text"
                  placeholder="Ej. MANGO, FRESA, TAMARINDO, MARACUYÁ"
                  value={formData.sabores}
                  onChange={(e) =>
                    setFormData({ ...formData, sabores: e.target.value.toUpperCase() })
                  }
                />
              </div>

              {/* NUEVA SECCIÓN: CHECKBOXES DE PAQUETES */}
              <div className="f-group">
                <label>Disponible en los siguientes paquetes:</label>
                {paquetes.length === 0 ? (
                  <p style={{ fontSize: "12px", color: "#a1a1aa" }}>
                    No hay paquetes creados aún.
                  </p>
                ) : (
                  <div style={{ display: "flex", gap: "15px", flexWrap: "wrap", marginTop: "6px" }}>
                    {paquetes.map((pkg) => (
                      <label 
                        key={pkg.id} 
                        style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", fontSize: "13px" }}
                      >
                        <input
                          type="checkbox"
                          checked={formData.paquetes_ids.includes(pkg.id)}
                          onChange={() => handlePaqueteCheck(pkg.id)}
                        />
                        {pkg.nombre.toUpperCase()}
                      </label>
                    ))}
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
                <button type="button" className="btn-save" onClick={handleAddCoctel}>
                  Agregar coctel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: EDITAR COCTEL */}
        {showEditModal && (
          <div className="modal-backdrop" onClick={() => setShowEditModal(false)}>
            <div className="modal-content coctel-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header-flex">
                <div>
                  <h2>Editar Coctel</h2>
                  <p className="modal-sub">
                    Completa la información para editar un coctel
                  </p>
                </div>
                <button className="close-x-btn" onClick={() => setShowEditModal(false)}>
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
                      setFormData({ ...formData, nombre: e.target.value.toUpperCase() })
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
                      <option key={cat.id || cat.id_categoria} value={cat.nombre}>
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
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ display: "none" }}
                    />
                  </label>
                </div>
                <div className="f-group">
                  <label>Vista previa</label>
                  <div className="preview-box">
                    {formData.imagen ? (
                      <img src={formData.imagen} alt="Preview" />
                    ) : (
                      <span style={{ fontSize: "11px", color: "#a1a1aa" }}>Sin imagen</span>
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
                    setFormData({ ...formData, ingredientes: e.target.value.toUpperCase() })
                  }
                />
              </div>

              {/* NUEVO CAMPO: SABORES */}
              <div className="f-group">
                <label>Sabores (Opcional - Separados por comas)</label>
                <input
                  type="text"
                  placeholder="Ej. MANGO, FRESA, TAMARINDO, MARACUYÁ"
                  value={formData.sabores}
                  onChange={(e) =>
                    setFormData({ ...formData, sabores: e.target.value.toUpperCase() })
                  }
                />
              </div>

              {/* NUEVA SECCIÓN: CHECKBOXES DE PAQUETES */}
              <div className="f-group">
                <label>Disponible en los siguientes paquetes:</label>
                {paquetes.length === 0 ? (
                  <p style={{ fontSize: "12px", color: "#a1a1aa" }}>
                    No hay paquetes creados aún.
                  </p>
                ) : (
                  <div style={{ display: "flex", gap: "15px", flexWrap: "wrap", marginTop: "6px" }}>
                    {paquetes.map((pkg) => (
                      <label 
                        key={pkg.id} 
                        style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", fontSize: "13px" }}
                      >
                        <input
                          type="checkbox"
                          checked={formData.paquetes_ids.includes(pkg.id)}
                          onChange={() => handlePaqueteCheck(pkg.id)}
                        />
                        {pkg.nombre.toUpperCase()}
                      </label>
                    ))}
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
                <button type="button" className="btn-save" onClick={handleSaveEdit}>
                  Guardar Cambios
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: AGREGAR CATEGORÍA */}
        {showCatModal && (
          <div className="modal-backdrop" onClick={() => setShowCatModal(false)}>
            <div className="modal-content categoria-modal" ref={catModalRef} onClick={(e) => e.stopPropagation()}>
              <div className="modal-header-flex">
                <div>
                  <h2>Agregar Categoria</h2>
                  <p className="modal-sub">
                    Completa la información para agregar una nueva categoria
                  </p>
                </div>
                <button className="close-x-btn" onClick={() => setShowCatModal(false)}>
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
                <button type="button" className="btn-save" onClick={handleAddCategory}>
                  Agregar categoria
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}