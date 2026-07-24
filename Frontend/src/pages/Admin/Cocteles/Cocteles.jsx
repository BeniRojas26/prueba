import React, { useState } from "react";
import "./Cocteles.css";
import Sidebar from "../../../components/Sidebar/Sidebar";

const INITIAL_COCTELES = [
  {
    id: 1,
    nombre: "TANTITO",
    ingredientes: "TEQUILA, NARANJA, LICOR DE CHILES Y LIMÓN",
    descripcion:
      "Es un cóctel de autor con toques cítricos y picantes, caracterizado por su sabor a naranja con un toque de chile.",
    imagen:
      "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=400",
    categoria: "Tequila",
    estado: "Activo",
    paquetes: ["MEDIUM", "PREMIUM"],
  },
  {
    id: 2,
    nombre: "MARACUZCAL",
    ingredientes: "MEZCAL, MARACUYÁ, LIMÓN, TOQUE DE ROMERO Y JAMAICA",
    descripcion:
      "Es un cóctel de autor tropical que combina de forma equilibrada la acidez fresca del maracuyá con las notas ahumadas del mezcal.",
    imagen:
      "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&q=80&w=400",
    categoria: "Mezcal",
    estado: "Activo",
    paquetes: ["PREMIUM"],
  },
  {
    id: 3,
    nombre: "BERRY FUSSION",
    ingredientes: "GINEBRA, FRUTOS ROJOS, TOQUE DE ALBAHACA, AGUA TÓNICA",
    descripcion:
      "Es un cóctel dulce y muy refrescante, donde la acidez de las bayas y el toque herbal de la albahaca realzan los botánicos naturales de la ginebra.",
    imagen:
      "https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&q=80&w=400",
    categoria: "Gin",
    estado: "Activo",
    paquetes: ["MEDIUM", "BASIC", "PREMIUM", "DIAMANTE"],
  },
];

export default function Cocteles() {
  const [activarMenu, setActivarMenu] = useState("eventos");

  const [cocteles, setCocteles] = useState(INITIAL_COCTELES);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("Todos");

  // Modales
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingCoctel, setEditingCoctel] = useState(null);

  // Formulario Coctel State
  const [formData, setFormData] = useState({
    nombre: "",
    categoria: "Tequila",
    estado: "Activo",
    descripcion: "",
    ingredientes: "",
    paquetes: [],
  });

  // Formulario Categoría State
  const [catData, setCatData] = useState({
    nombre: "",
    estado: "Activo",
  });

  const handleOpenEdit = (coctel) => {
    setEditingCoctel(coctel);
    setFormData({
      nombre: coctel.nombre,
      categoria: coctel.categoria,
      estado: coctel.estado,
      descripcion: coctel.descripcion,
      ingredientes: coctel.ingredientes,
      paquetes: coctel.paquetes || [],
    });
    setShowEditModal(true);
  };

  const togglePaqueteSelect = (pkg) => {
    if (formData.paquetes.includes(pkg)) {
      setFormData({
        ...formData,
        paquetes: formData.paquetes.filter((p) => p !== pkg),
      });
    } else {
      setFormData({ ...formData, paquetes: [...formData.paquetes, pkg] });
    }
  };

  const handleDelete = (id) => {
    if (window.confirm("¿Deseas eliminar este cóctel?")) {
      setCocteles(cocteles.filter((c) => c.id !== id));
    }
  };

  const filteredCocteles = cocteles.filter((item) => {
    const matchesSearch = item.nombre
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoriaFiltro === "Todos" || item.categoria === categoriaFiltro;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />

        {/* HEADER Y BOTONES SUPERIORES */}
        <header className="cocteles-header">
          <div>
            <h1>Cocteles</h1>
            <p className="subtitle">Gestión del catálogo de cocteles</p>
          </div>
          <div className="top-actions">
            <button className="btn-dark" onClick={() => setShowAddModal(true)}>
              + Agregar Coctel
            </button>
            <button className="btn-dark" onClick={() => setShowCatModal(true)}>
              + Agregar Categoria
            </button>
          </div>
        </header>

        {/* TARJETAS KPI */}
        <div className="kpis-row">
          <div className="kpi-box">
            <span className="kpi-icon">🍷</span>
            <div>
              <span className="kpi-number">30</span>
              <span className="kpi-label">Total de Cocteles</span>
            </div>
          </div>
          <div className="kpi-box">
            <span className="kpi-icon">✔</span>
            <div>
              <span className="kpi-number">5</span>
              <span className="kpi-label">Total de Cocteles</span>
            </div>
          </div>
          <div className="kpi-box">
            <span className="kpi-icon">🍷</span>
            <div>
              <span className="kpi-number">6</span>
              <span className="kpi-label">Categorias</span>
            </div>
          </div>
        </div>

        {/* BARRA DE BÚSQUEDA Y FILTRO */}
        <div className="search-filter-bar">
          <input
            type="text"
            placeholder="Buscar coctel..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="coctel-search-input"
          />
          <select
            value={categoriaFiltro}
            onChange={(e) => setCategoriaFiltro(e.target.value)}
            className="category-select"
          >
            <option value="Todos">Todos</option>
            <option value="Tequila">Tequila</option>
            <option value="Mezcal">Mezcal</option>
            <option value="Gin">Gin</option>
          </select>
        </div>

        {/* GRID DE COCTELES */}
        <div className="cocteles-grid">
          {filteredCocteles.map((coctel) => (
            <div key={coctel.id} className="coctel-card">
              <div className="card-top-icons">
                <button
                  className="icon-btn"
                  onClick={() => handleOpenEdit(coctel)}
                >
                  ✏️
                </button>
                <button
                  className="icon-btn"
                  onClick={() => handleDelete(coctel.id)}
                >
                  🗑️
                </button>
              </div>

              <div className="coctel-img-wrapper">
                <img src={coctel.imagen} alt={coctel.nombre} />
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
                        className={`pkg-badge badge-${pkg.toLowerCase()}`}
                      >
                        {pkg}
                      </span>
                    ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* MODAL: AGREGAR COCTEL */}
        {showAddModal && (
          <div className="modal-backdrop">
            <div className="modal-content coctel-modal">
              <h2>Agregar Coctel</h2>
              <p className="modal-sub">
                Completa la información para agregar un nuevo coctel
              </p>

              <div className="form-row-3">
                <div className="f-group">
                  <label>Nombre del coctel</label>
                  <input type="text" placeholder="Ej. Berry fussion" />
                </div>
                <div className="f-group">
                  <label>Categoria</label>
                  <select>
                    <option>Gin</option>
                    <option>Tequila</option>
                    <option>Mezcal</option>
                  </select>
                </div>
                <div className="f-group">
                  <label>Estado</label>
                  <select>
                    <option>Activo</option>
                    <option>Inactivo</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="f-group">
                  <label>Imagen del coctel</label>
                  <div className="upload-box">
                    <span>⬆</span>
                    <p>Subir imagen (PNG, JPG max 5MB)</p>
                  </div>
                </div>
                <div className="f-group">
                  <label>Vista previa</label>
                  <div className="preview-box">
                    <img
                      src="https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&q=80&w=200"
                      alt="Preview"
                    />
                  </div>
                </div>
              </div>

              <div className="f-group">
                <label>Descripción del coctel</label>
                <textarea
                  placeholder="Ej. Infusión botánica de ginebra con pétalos de rosa..."
                  rows="2"
                ></textarea>
              </div>

              <div className="f-group">
                <label>Ingredientes</label>
                <input
                  type="text"
                  placeholder="Ej. Ginebra, Frutos rojos, Agua tónica"
                />
              </div>

              <div className="f-group">
                <label>Paquete</label>
                <div className="modal-packages-selector">
                  {["MEDIUM", "BASIC", "PREMIUM", "DIAMANTE"].map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={`pkg-select-btn ${formData.paquetes.includes(p) ? "selected" : ""}`}
                      onClick={() => togglePaqueteSelect(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="modal-buttons">
                <button
                  className="btn-cancel"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancelar
                </button>
                <button
                  className="btn-save"
                  onClick={() => setShowAddModal(false)}
                >
                  Agregar coctel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: EDITAR COCTEL */}
        {showEditModal && (
          <div className="modal-backdrop">
            <div className="modal-content coctel-modal">
              <h2>Editar Coctel</h2>
              <p className="modal-sub">
                Completa la información para editar un coctel
              </p>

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
                    <option value="Gin">Gin</option>
                    <option value="Tequila">Tequila</option>
                    <option value="Mezcal">Mezcal</option>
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
                  <div className="upload-box">
                    <span>⬆</span>
                    <p>Subir imagen (PNG, JPG max 5MB)</p>
                  </div>
                </div>
                <div className="f-group">
                  <label>Vista previa</label>
                  <div className="preview-box">
                    <img src={editingCoctel?.imagen} alt="Preview" />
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
                <label>Paquete</label>
                <div className="modal-packages-selector">
                  {["MEDIUM", "BASIC", "PREMIUM", "DIAMANTE"].map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={`pkg-select-btn ${formData.paquetes.includes(p) ? "selected" : ""}`}
                      onClick={() => togglePaqueteSelect(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="modal-buttons">
                <button
                  className="btn-cancel"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancelar
                </button>
                <button
                  className="btn-save"
                  onClick={() => setShowEditModal(false)}
                >
                  Guardar Cambios
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: AGREGAR CATEGORÍA */}
        {showCatModal && (
          <div className="modal-backdrop">
            <div className="modal-content cat-modal">
              <h2>Agregar Categoria</h2>
              <p className="modal-sub">
                Completa la información para agregar una nueva categoria
              </p>

              <div className="form-row-2">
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
                  className="btn-cancel"
                  onClick={() => setShowCatModal(false)}
                >
                  Cancelar
                </button>
                <button
                  className="btn-save"
                  onClick={() => setShowCatModal(false)}
                >
                  Agregar categoria
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
  );
}
