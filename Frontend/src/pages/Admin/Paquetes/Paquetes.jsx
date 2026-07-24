import React, { useState, useEffect } from "react";
import "./Paquetes.css";
import Sidebar from "../../../components/Sidebar/Sidebar";
import api from "../../../api/axios.js";

const PAQUETE_COLORES = {
  Básico: "#ccebc5", 
  Medium: "#fdf1cc", 
  Premium: "#f3d1d1", 
  Diamante: "#c2e7f0", 
  default: "#ffffff", 
};

export default function Paquetes() {
  const [activarMenu, setActivarMenu] = useState("paquetes");
  const [paquetes, setPaquetes] = useState([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  
  // Estado para saber si estamos editando un paquete existente y cuál es su ID
  const [editandoId, setEditandoId] = useState(null);

  const [nuevoPaquete, setNuevoPaquete] = useState({
    nombre_paquete: "Básico",
    descripcion: "",
    precio_base: "",
    cantidad_bebidas: "",
    horas_incluidas: "",
    precio_hora_extra: "",
  });

  const cargarPaquetes = async () => {
    try {
      const response = await api.get("/paquetes");
      setPaquetes(response.data);
    } catch (error) {
      console.error("Error al cargar paquetes:", error);
    }
  };

  const guardarPaquete = async (e) => {
    e.preventDefault();

    const colorAsignado = PAQUETE_COLORES[nuevoPaquete.nombre_paquete] || PAQUETE_COLORES.default;

    const paqueteConColor = {
      ...nuevoPaquete,
      color_tarjeta: colorAsignado,
    };

    try {
      if (editandoId) {
        // Si hay un ID en edición, hacemos PUT para actualizar
        await api.put(`/paquetes/${editandoId}`, paqueteConColor);
        alert("Paquete actualizado correctamente");
      } else {
        // Si no hay ID, hacemos POST para crear uno nuevo
        await api.post("/paquetes", paqueteConColor);
        alert("Paquete creado correctamente");
      }

      setMostrarModal(false);
      limpiarFormulario();
      cargarPaquetes();
    } catch (error) {
      console.error(error);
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
      precio_base: paquete.precio_base,
      cantidad_bebidas: paquete.cantidad_bebidas,
      horas_incluidas: paquete.horas_incluidas,
      precio_hora_extra: paquete.precio_hora_extra,
    });
    setMostrarModal(true);
  };

  const limpiarFormulario = () => {
    setNuevoPaquete({
      nombre_paquete: "Básico",
      descripcion: "",
      precio_base: "",
      cantidad_bebidas: "",
      horas_incluidas: "",
      precio_hora_extra: "",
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
      case "Básico": return "card-basico";
      case "Medium": return "card-medium";
      case "Premium": return "card-premium";
      case "Diamante": return "card-diamante";
      default: return "";
    }
  };

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />
      <div className="paquetes-container">
        {/* HEADER */}
        <header className="paquetes-header">
          <h1>Paquetes</h1>
          <p className="subtitle">Gestión de paquetes de servicio</p>
        </header>

        <div className="paquetes-actions-top">
          <button
            className="btn-crear-paquete"
            onClick={abrirModalCrear}
          >
            + Nuevo paquete
          </button>
        </div>

        {/* KPIS SUPERIORES */}
        <div className="paquetes-kpis-grid">
          <div className="kpi-card-p">
            <span className="kpi-icon-p">📦</span>
            <div className="kpi-text-p">
              <h2>{paquetes.length}</h2>
              <p>Total de paquetes</p>
            </div>
          </div>

          <div className="kpi-card-p">
            <span className="kpi-icon-p">📦</span>
            <div className="kpi-text-p">
              <h2>{paquetes.length}</h2>
              <p>Paquetes activos</p>
            </div>
          </div>

          <div className="kpi-card-p">
            <span className="kpi-icon-p">👑</span>
            <div className="kpi-text-p">
              <h2>Premium</h2>
              <p>Más vendido</p>
            </div>
          </div>
        </div>

        {/* GRID DE PAQUETES */}
        <div className="paquetes-grid">
          {paquetes.map((paquete) => (
            <div
              key={paquete.id_paquete}
              className={`paquete-card ${obtenerClaseColor(paquete.nombre_paquete)}`}
            >
              <div className="paquete-content">
                <h2 className="paquete-title">{paquete.nombre_paquete}</h2>
                <p className="paquete-description">{paquete.descripcion}</p>

                <div className="paquete-price-block">
                  <p>
                    <strong>Precio:</strong> ${paquete.precio_base}
                  </p>
                  <p>
                    <strong>Bebidas:</strong> {paquete.cantidad_bebidas}
                  </p>
                  <p>
                    <strong>Horas:</strong> {paquete.horas_incluidas}
                  </p>
                  <p>
                    <strong>Hora extra:</strong> ${paquete.precio_hora_extra}
                  </p>
                </div>
              </div>

              <div className="paquete-actions">
                <button 
                  className="icon-action-btn" 
                  title="Editar"
                  onClick={() => abrirModalEditar(paquete)}
                >
                  ✏️
                </button>
                <button
                  className="icon-action-btn"
                  title="Eliminar"
                  onClick={() => handleDelete(paquete.id_paquete)}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MODAL */}
      {mostrarModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{editandoId ? "Editar paquete" : "Nuevo paquete"}</h2>

            <form onSubmit={guardarPaquete}>
              <label htmlFor="nombre-paquete-select">Tipo de paquete:</label>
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

              <textarea
                placeholder="Descripción"
                value={nuevoPaquete.descripcion}
                onChange={(e) =>
                  setNuevoPaquete({
                    ...nuevoPaquete,
                    descripcion: e.target.value,
                  })
                }
              />

              <input
                type="number"
                placeholder="Precio base"
                value={nuevoPaquete.precio_base}
                onChange={(e) =>
                  setNuevoPaquete({
                    ...nuevoPaquete,
                    precio_base: e.target.value,
                  })
                }
                required
              />

              <input
                type="number"
                placeholder="Cantidad de bebidas"
                value={nuevoPaquete.cantidad_bebidas}
                onChange={(e) =>
                  setNuevoPaquete({
                    ...nuevoPaquete,
                    cantidad_bebidas: e.target.value,
                  })
                }
              />

              <input
                type="number"
                placeholder="Horas incluidas"
                value={nuevoPaquete.horas_incluidas}
                onChange={(e) =>
                  setNuevoPaquete({
                    ...nuevoPaquete,
                    horas_incluidas: e.target.value,
                  })
                }
              />

              <input
                type="number"
                placeholder="Precio hora extra"
                value={nuevoPaquete.precio_hora_extra}
                onChange={(e) =>
                  setNuevoPaquete({
                    ...nuevoPaquete,
                    precio_hora_extra: e.target.value,
                  })
                }
              />

              <div className="modal-buttons">
                <button type="submit">{editandoId ? "Actualizar" : "Guardar"}</button>
                <button type="button" onClick={() => setMostrarModal(false)}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}