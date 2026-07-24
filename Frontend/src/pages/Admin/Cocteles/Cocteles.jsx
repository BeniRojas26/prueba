import React, { useState } from "react";
import "./Cocteles.css";
import Sidebar from "../../../components/Sidebar/Sidebar";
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

  // ESTADOS DINÁMICOS (INICIAN VACÍOS)
  const [cocteles, setCocteles] = useState([]);
  const [categorias, setCategorias] = useState([]);

  // Búsqueda y Filtro
  const [searchTerm, setSearchTerm] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("Todos");

  // Modales
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingCoctel, setEditingCoctel] = useState(null);

  // Formulario Coctel State
  const initialFormState = {
    nombre: "",
    categoria: "",
    estado: "Activo",
    descripcion: "",
    ingredientes: "",
    paquetes: [],
    imagen: "",
  };
  const [formData, setFormData] = useState(initialFormState);

  // Formulario Categoría State
  const [catData, setCatData] = useState({
    nombre: "",
    estado: "Activo",
  });

  // MANEJADORES DE IMAGEN
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setFormData((prev) => ({ ...prev, imagen: imageUrl }));
    }
  };

  // SELECCIÓN DE PAQUETES (TOGGLE)
  const togglePaqueteSelect = (pkg) => {
    setFormData((prev) => {
      const existe = prev.paquetes.includes(pkg);
      return {
        ...prev,
        paquetes: existe
          ? prev.paquetes.filter((p) => p !== pkg)
          : [...prev.paquetes, pkg],
      };
    });
  };

  // ABRIR MODAL EDITAR
  const handleOpenEdit = (coctel) => {
    setEditingCoctel(coctel);
    setFormData({
      nombre: coctel.nombre,
      categoria: coctel.categoria,
      estado: coctel.estado,
      descripcion: coctel.descripcion,
      ingredientes: coctel.ingredientes,
      paquetes: coctel.paquetes || [],
      imagen: coctel.imagen || "",
    });
    setShowEditModal(true);
  };

  // AGREGAR COCTEL
  const handleAddCoctel = (e) => {
    e.preventDefault();
    if (!formData.nombre.trim()) {
      alert("Por favor ingresa el nombre del cóctel");
      return;
    }
    const newCoctel = {
      ...formData,
      id: Date.now(),
      categoria: formData.categoria || (categorias[0]?.nombre || "Sin categoría"),
    };
    setCocteles([...cocteles, newCoctel]);
    setFormData(initialFormState);
    setShowAddModal(false);
  };

  // GUARDAR EDICIÓN
  const handleSaveEdit = (e) => {
    e.preventDefault();
    setCocteles(
      cocteles.map((item) =>
        item.id === editingCoctel.id ? { ...formData, id: editingCoctel.id } : item
      )
    );
    setFormData(initialFormState);
    setShowEditModal(false);
    setEditingCoctel(null);
  };

  // ELIMINAR COCTEL
  const handleDelete = (id) => {
    if (window.confirm("¿Deseas eliminar este cóctel?")) {
      setCocteles(cocteles.filter((c) => c.id !== id));
    }
  };

  // AGREGAR CATEGORÍA
  const handleAddCategory = (e) => {
    e.preventDefault();
    if (!catData.nombre.trim()) {
      alert("Ingresa el nombre de la categoría");
      return;
    }
    const newCategory = {
      id: Date.now(),
      nombre: catData.nombre.trim(),
      estado: catData.estado,
    };
    setCategorias([...categorias, newCategory]);
    setCatData({ nombre: "", estado: "Activo" });
    setShowCatModal(false);
  };

  // FILTRADO DINÁMICO
  const filteredCocteles = cocteles.filter((item) => {
    const matchesSearch = item.nombre
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoriaFiltro === "Todos" || item.categoria === categoriaFiltro;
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
        {/* HEADER Y BOTONES SUPERIORES */}
        <header className="cocteles-header">
          <div>
            <h1>Cocteles</h1>
            <p className="subtitle">Gestión del catálogo de cocteles</p>
          </div>
          <div className="top-actions">
            <button className="btn-dark" onClick={() => {
              setFormData({
                ...initialFormState,
                categoria: categorias[0]?.nombre || "",
              });
              setShowAddModal(true);
            }}>
              <Plus size={15} /> Agregar Coctel
            </button>
            <button className="btn-dark" onClick={() => setShowCatModal(true)}>
              <FolderPlus size={15} /> Agregar Categoria
            </button>
          </div>
        </header>

        {/* TARJETAS KPI (100% DINÁMICAS) */}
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

        {/* BARRA DE BÚSQUEDA Y FILTRO DE CATEGORÍAS */}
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
              <option key={cat.id} value={cat.nombre}>
                {cat.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* GRID DE COCTELES */}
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

                  <div className="coctel-badges">
                    {coctel.paquetes &&
                      coctel.paquetes.map((pkg) => (
                        <span
                          key={pkg}
                          className={`pkg-badge pkg-btn-${pkg.toLowerCase()}`}
                        >
                          {pkg}
                        </span>
                      ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MODAL: AGREGAR COCTEL */}
        {showAddModal && (
          <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
            <div className="modal-content coctel-modal" onClick={(e) => e.stopPropagation()}>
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
                      setFormData({ ...formData, nombre: e.target.value })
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
                        <option key={cat.id} value={cat.nombre}>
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
                    setFormData({ ...formData, ingredientes: e.target.value })
                  }
                />
              </div>

              <div className="f-group">
                <label>Paquete</label>
                <div className="modal-packages-selector">
                  {["BASIC", "MEDIUM", "PREMIUM", "DIAMANTE"].map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={`pkg-select-btn pkg-btn-${p.toLowerCase()} ${
                        formData.paquetes.includes(p) ? "selected" : ""
                      }`}
                      onClick={() => togglePaqueteSelect(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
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
                      setFormData({ ...formData, nombre: e.target.value })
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
                      <option key={cat.id} value={cat.nombre}>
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
                    setFormData({ ...formData, ingredientes: e.target.value })
                  }
                />
              </div>

              <div className="f-group">
                <label>Paquetes</label>
                <div className="modal-packages-selector">
                  {["BASIC", "MEDIUM", "PREMIUM", "DIAMANTE"].map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={`pkg-select-btn pkg-btn-${p.toLowerCase()} ${
                        formData.paquetes.includes(p) ? "selected" : ""
                      }`}
                      onClick={() => togglePaqueteSelect(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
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
            <div className="modal-content categoria-modal" onClick={(e) => e.stopPropagation()}>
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