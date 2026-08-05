import React, { useState, useEffect } from "react";
import "./Paquetes.css";
import Sidebar from "../../../features/Sidebar/Sidebar";
import api from "../../../api/axios.js";

const PAQUETE_COLORES = {
  Básico: "#ccebc5",
  Medium: "#fdf1cc",
  Premium: "#f3d1d1",
  Diamante: "#c2e7f0",
  default: "#ffffff",
};

const ORDEN_JERARQUIA = {
  Básico: 1,
  Medium: 2,
  Premium: 3,
  Diamante: 4,
};

// Íconos SVG
const PackageIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m7.5 4.27 9 5.15" />
    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
    <path d="m3.3 7 8.7 5 8.7-5" />
    <path d="M12 22V12" />
  </svg>
);

const EmptyPackageIcon = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="m7.5 4.27 9 5.15" />
    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
    <path d="m3.3 7 8.7 5 8.7-5" />
    <path d="M12 22V12" />
  </svg>
);

const CrownIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.3 8.87l5.487.8a.5.5 0 0 1 .277.852l-3.97 3.87 1.05 5.463a.5.5 0 0 1-.726.527L12 18.802l-4.918 2.58a.5.5 0 0 1-.726-.527l1.05-5.463-3.97-3.87a.5.5 0 0 1 .277-.852l5.487-.8 2.862-5.604z" />
  </svg>
);

const EditIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
  </svg>
);

const TrashIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
  </svg>
);

export default function Paquetes() {
  const [activarMenu, setActivarMenu] = useState("paquetes");
  const [paquetes, setPaquetes] = useState([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [editandoId, setEditandoId] = useState(null);

  const [nuevoPaquete, setNuevoPaquete] = useState({
    nombre_paquete: "Básico",
    descripcion: "",
    precio_bienvenida: "",
    precio_4_horas: "",
    precio_6_horas: "",
    precio_hora_extra: "",
    porcentaje_copeo: "20",
    imagen: null,
    popular: 0,
    estado: "Activo",
  });

  const cargarPaquetes = async () => {
    try {
      const response = await api.get("/paquetes");
      const paquetesOrdenados = response.data.sort((a, b) => {
        const ordenA = ORDEN_JERARQUIA[a.nombre_paquete] || 99;
        const ordenB = ORDEN_JERARQUIA[b.nombre_paquete] || 99;
        return ordenA - ordenB;
      });
      setPaquetes(paquetesOrdenados);
    } catch (error) {
      console.error("Error al cargar paquetes:", error);
    }
  };

  const guardarPaquete = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("nombre_paquete", nuevoPaquete.nombre_paquete);
    formData.append("descripcion", nuevoPaquete.descripcion);
    formData.append("precio_bienvenida", Number(nuevoPaquete.precio_bienvenida) || 0);
    formData.append("precio_4_horas", Number(nuevoPaquete.precio_4_horas) || 0);
    formData.append("precio_6_horas", Number(nuevoPaquete.precio_6_horas) || 0);
    formData.append("precio_hora_extra", Number(nuevoPaquete.precio_hora_extra) || 0);
    formData.append("porcentaje_copeo", Number(nuevoPaquete.porcentaje_copeo) || 0);
    formData.append("popular", Number(nuevoPaquete.popular) || 0);
    formData.append("estado", nuevoPaquete.estado);

    if (nuevoPaquete.imagen) {
      formData.append("imagen", nuevoPaquete.imagen);
    }

    try {
      const config = {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      };

      if (editandoId) {
        await api.put(`/paquetes/${editandoId}`, formData, config);
      } else {
        await api.post("/paquetes", formData, config);
      }

      setMostrarModal(false);
      limpiarFormulario();
      cargarPaquetes();
    } catch (error) {
      console.error("Error al guardar paquete:", error.response?.data || error);
      alert(editandoId ? "Error al actualizar paquete" : "Error al crear paquete");
    }
  };

  const abrirModalCrear = () => {
    limpiarFormulario();
    setEditandoId(null);
    setMostrarModal(true);
  };

  const abrirModalEditar = (paquete) => {
    setEditandoId(paquete.id_paquete);
    setNuevoPaquete({
      nombre_paquete: paquete.nombre_paquete,
      descripcion: paquete.descripcion || "",
      precio_bienvenida: paquete.precio_bienvenida || "",
      precio_4_horas: paquete.precio_4_horas || "",
      precio_6_horas: paquete.precio_6_horas || "",
      precio_hora_extra: paquete.precio_hora_extra || "",
      porcentaje_copeo: paquete.porcentaje_copeo || "20",
      imagen: null,
      popular: paquete.popular || 0,
      estado: paquete.estado || "Activo",
    });
    setMostrarModal(true);
  };

  const limpiarFormulario = () => {
    setNuevoPaquete({
      nombre_paquete: "Básico",
      descripcion: "",
      precio_bienvenida: "",
      precio_4_horas: "",
      precio_6_horas: "",
      precio_hora_extra: "",
      porcentaje_copeo: "20",
      imagen: null,
      popular: 0,
      estado: "Activo",
    });
    setEditandoId(null);
  };

  useEffect(() => {
    cargarPaquetes();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("¿Deseas eliminar este paquete?")) {
      try {
        await api.delete(`/paquetes/${id}`);
        cargarPaquetes();
      } catch (error) {
        console.error(error);
        alert("Error al eliminar el paquete");
      }
    }
  };

  const obtenerClaseColor = (nombre) => {
    switch (nombre) {
      case "Básico":
        return "card-basico";
      case "Medium":
        return "card-medium";
      case "Premium":
        return "card-premium";
      case "Diamante":
        return "card-diamante";
      default:
        return "";
    }
  };

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />

      <main className="paquetes-container">
        {/* HEADER SUPERIOR */}
        <header className="paquetes-header-flex">
          <div>
            <h1 className="paquetes-main-title">Paquetes</h1>
            <p className="subtitle">Gestión de paquetes de servicio</p>
          </div>
          <button className="btn-agregar-paquete" onClick={abrirModalCrear}>
            + Nuevo paquete
          </button>
        </header>

        {/* KPIS SUPERIORES */}
        <div className="paquetes-kpis-grid">
          <div className="kpi-card-p">
            <div className="kpi-icon-wrapper">
              <PackageIcon />
            </div>
            <div className="kpi-content-p">
              <h2>{paquetes.length}</h2>
              <p>Total de paquetes</p>
            </div>
          </div>

          <div className="kpi-card-p">
            <div className="kpi-icon-wrapper">
              <PackageIcon />
            </div>
            <div className="kpi-content-p">
              <h2>{paquetes.length}</h2>
              <p>Paquetes activos</p>
            </div>
          </div>

          <div className="kpi-card-p">
            <div className="kpi-icon-wrapper">
              <CrownIcon />
            </div>
            <div className="kpi-content-p">
              <h2>Premium</h2>
              <p>Más vendido</p>
            </div>
          </div>
        </div>

        {/* CONTENEDOR PRINCIPAL TIPO EVENTOS */}
        <div className="panel-listado-container">
          <div className="panel-listado-header">
            <h2>Lista de Paquetes</h2>
          </div>

          {/* RENDERIZADO CONDICIONAL: ESTADO VACÍO VS GRID DE TARJETAS */}
          {paquetes.length === 0 ? (
            <div className="empty-state-container">
              <EmptyPackageIcon />
              <h3>No hay paquetes registrados</h3>
              <p>Los paquetes registrados en la base de datos aparecerán aquí.</p>
            </div>
          ) : (
            <div className="paquetes-grid">
              {paquetes.map((paquete) => {
                const colorFondo = PAQUETE_COLORES[paquete.nombre_paquete] || PAQUETE_COLORES.default;
                return (
                  <div
                    key={paquete.id_paquete}
                    className={`paquete-card ${obtenerClaseColor(paquete.nombre_paquete)}`}
                    style={{ backgroundColor: colorFondo }}
                  >
                    <div className="paquete-img-container">
                      {paquete.imagen ? (
                        <img
                          src={`http://localhost:4000${paquete.imagen}`}
                          alt={paquete.nombre_paquete}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        <span style={{ fontSize: "12px", color: "#888" }}>Sin imagen</span>
                      )}
                    </div>

                    <div className="paquete-content">
                      <h2 className="paquete-title">{paquete.nombre_paquete}</h2>
                      <p className="paquete-description">{paquete.descripcion}</p>

                      <div className="paquete-price-block">
                        <p><strong>Bienvenida:</strong> ${paquete.precio_bienvenida || 0}</p>
                        <p><strong>4 Horas:</strong> ${paquete.precio_4_horas || 0}</p>
                        <p><strong>6 Horas:</strong> ${paquete.precio_6_horas || 0}</p>
                        <p><strong>Hora extra:</strong> ${paquete.precio_hora_extra || 0}</p>
                      </div>
                    </div>

                    <div className="paquete-actions">
                      <button
                        className="icon-action-btn"
                        title="Editar"
                        onClick={() => abrirModalEditar(paquete)}
                      >
                        <EditIcon />
                      </button>
                      <button
                        className="icon-action-btn delete"
                        title="Eliminar"
                        onClick={() => handleDelete(paquete.id_paquete)}
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* TABLA DE TARIFAS (REFLEJO DE LA HOJA DE EXCEL) */}
        {/* TABLA DE TARIFAS UNIFICADA */}
<div className="tarifas-card-container">
  <div className="tarifas-header-text">
    <h2>Tabla de Tarifas</h2>
    <p>Consulta los precios de cada paquete según las horas de servicio.</p>
  </div>

  <div className="tarifas-table-wrapper">
    <table className="tarifas-table-modern">
      <thead>
        <tr>
          <th>
            <div className="th-content">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              HORAS DE SERVICIO
            </div>
          </th>
          {["Básico", "Medium", "Premium", "Diamante"].map((catName) => {
            const pkg = paquetes.find((p) => p.nombre_paquete.toLowerCase() === catName.toLowerCase());
            return (
              <th key={catName}>
                <div className="th-content">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                  COCTELERÍA {catName.toUpperCase()}
                </div>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {/* Fila Bienvenida */}
        <tr>
          <td className="col-hora">Bienvenida (PIEZAS)</td>
          {["Básico", "Medium", "Premium", "Diamante"].map((catName) => {
            const pkg = paquetes.find((p) => p.nombre_paquete.toLowerCase() === catName.toLowerCase());
            return <td key={catName}>${Number(pkg?.precio_bienvenida || 0).toFixed(2)}</td>;
          })}
        </tr>

        {/* Filas de 1 a 10 Horas */}
{[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((hora) => {
  const esDestacada = hora === 4 || hora === 6;
  return (
    <tr key={hora} className={esDestacada ? "row-destacada" : ""}>
      <td className="col-hora">{hora} {hora === 1 ? "Hora" : "Horas"}</td>
      {["Básico", "Medium", "Premium", "Diamante"].map((catName) => {
        const pkg = paquetes.find((p) => p.nombre_paquete.toLowerCase() === catName.toLowerCase());
        if (!pkg) return <td key={catName}>$0.00</td>;

        const p4 = Number(pkg.precio_4_horas || 0);
        const p6 = Number(pkg.precio_6_horas || 0);
        const pExtra = Number(pkg.precio_hora_extra || 0);

        let valorCalculado = 0;
        const nombreCat = catName.toLowerCase();

        // VALORES EXACTOS DE LA HOJA DE EXCEL
        if (nombreCat === "básico" || nombreCat === "basico") {
          const tablaBasico = { 1: 82, 2: 128, 3: 131, 4: p4 || 135, 5: 155, 6: p6 || 171, 7: 202, 8: 228, 9: 259, 10: 290 };
          valorCalculado = tablaBasico[hora] || (p6 + (hora - 6) * pExtra);
        } 
        else if (nombreCat === "medium") {
          const tablaMedium = { 1: 98, 2: 176, 3: 186, 4: p4 || 197, 5: 223, 6: p6 || 248, 7: 290, 8: 331, 9: 373, 10: 414 };
          valorCalculado = tablaMedium[hora] || (p6 + (hora - 6) * pExtra);
        } 
        else if (nombreCat === "premium") {
          const tablaPremium = { 1: 139, 2: 259, 3: 279, 4: p4 || 300, 5: 342, 6: p6 || 383, 7: 445, 8: 507, 9: 569, 10: 631 };
          valorCalculado = tablaPremium[hora] || (p6 + (hora - 6) * pExtra);
        } 
        else if (nombreCat === "diamante") {
          const tablaDiamante = { 1: 210, 2: 350, 3: 410, 4: p4 || 480, 5: 580, 6: p6 || 660, 7: 700, 8: 750, 9: 800, 10: 850 };
          valorCalculado = tablaDiamante[hora] || (p6 + (hora - 6) * pExtra);
        } 
        else {
          // Lógica de respaldo si no coincide con los paquetes tradicionales
          if (hora === 4) valorCalculado = p4;
          else if (hora === 6) valorCalculado = p6;
          else if (hora === 5) valorCalculado = p4 + (p6 - p4) / 2;
          else if (hora < 4) valorCalculado = p4 * (0.5 + hora * 0.125);
          else valorCalculado = p6 + (hora - 6) * pExtra;
        }

        return <td key={catName}>${valorCalculado.toFixed(2)}</td>;
      })}
    </tr>
  );
})}
      </tbody>
      {/* Pie de tabla: Hora Extra */}
      <tfoot>
        <tr className="row-footer-extra">
          <td className="col-hora">
            <div className="th-content" style={{ justifyContent: "flex-start" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              HORA EXTRA
            </div>
          </td>
          {["Básico", "Medium", "Premium", "Diamante"].map((catName) => {
            const pkg = paquetes.find((p) => p.nombre_paquete.toLowerCase() === catName.toLowerCase());
            return <td key={catName}>${Number(pkg?.precio_hora_extra || 0).toFixed(2)}</td>;
          })}
        </tr>
      </tfoot>
    </table>
  </div>
</div>
      </main>

      {/* MODAL NUEVO / EDITAR PAQUETE */}
      {mostrarModal && (
        <div className="modal-overlay">
          <div className="modal-content-p">
            <div className="modal-header-p">
              <h2>{editandoId ? "Editar Paquete" : "Nuevo Paquete"}</h2>
              <button className="close-btn" onClick={() => setMostrarModal(false)}>
                ×
              </button>
            </div>

            <form onSubmit={guardarPaquete} className="modal-form-p">
              <div className="form-group-p">
                <label htmlFor="nombre-paquete-select">Tipo de paquete</label>
                <select
                  id="nombre-paquete-select"
                  value={nuevoPaquete.nombre_paquete}
                  onChange={(e) =>
                    setNuevoPaquete({
                      ...nuevoPaquete,
                      nombre_paquete: e.target.value,
                    })
                  }
                  required
                >
                  <option value="Básico">Básico</option>
                  <option value="Medium">Medium</option>
                  <option value="Premium">Premium</option>
                  <option value="Diamante">Diamante</option>
                </select>
              </div>

              <div className="form-group-p">
                <label>Descripción</label>
                <textarea
                  placeholder="Escribe una breve descripción del servicio..."
                  rows="3"
                  value={nuevoPaquete.descripcion}
                  onChange={(e) =>
                    setNuevoPaquete({
                      ...nuevoPaquete,
                      descripcion: e.target.value,
                    })
                  }
                />
              </div>

              <div className="form-group-p">
                <label>Imagen del Paquete</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setNuevoPaquete({
                      ...nuevoPaquete,
                      imagen: e.target.files[0],
                    })
                  }
                />
              </div>

              <div className="form-row-grid">
                <div className="form-group-p">
                  <label>Precio Bienvenida</label>
                  <input
                    type="number"
                    value={nuevoPaquete.precio_bienvenida}
                    onChange={(e) =>
                      setNuevoPaquete({
                        ...nuevoPaquete,
                        precio_bienvenida: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="form-group-p">
                  <label>Precio 4 Horas</label>
                  <input
                    type="number"
                    value={nuevoPaquete.precio_4_horas}
                    onChange={(e) =>
                      setNuevoPaquete({
                        ...nuevoPaquete,
                        precio_4_horas: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="form-group-p">
                  <label>Precio 6 Horas</label>
                  <input
                    type="number"
                    value={nuevoPaquete.precio_6_horas}
                    onChange={(e) =>
                      setNuevoPaquete({
                        ...nuevoPaquete,
                        precio_6_horas: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="form-group-p">
                  <label>Precio Hora Extra</label>
                  <input
                    type="number"
                    value={nuevoPaquete.precio_hora_extra}
                    onChange={(e) =>
                      setNuevoPaquete({
                        ...nuevoPaquete,
                        precio_hora_extra: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="modal-buttons-p">
                <button
                  type="button"
                  className="btn-cancelar"
                  onClick={() => setMostrarModal(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-guardar">
                  {editandoId ? "Actualizar" : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}