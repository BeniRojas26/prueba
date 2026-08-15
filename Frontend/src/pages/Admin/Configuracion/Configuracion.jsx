import { useState, useEffect } from "react";
import "./Configuracion.css";
import Sidebar from "../../../features/Sidebar/Sidebar";
import api from "../../../api/axios.js";
import { MapPin, UserCheck, Pencil, Trash2 } from "lucide-react";

export default function Configuracion() {
  const [activarMenu, setActivarMenu] = useState("configuracion");

  // Estado Administradores
  const [admins, setAdmins] = useState([]);
  const [editandoId, setEditandoId] = useState(null);
  const [nuevoAdmin, setNuevoAdmin] = useState({
    nombre: "",
    correo: "",
    usuario: "",
    contrasena: "",
    rol: "admin",
  });

  // Estado Ciudades
  const [ciudades, setCiudades] = useState([]);
  const [editandoCiudadId, setEditandoCiudadId] = useState(null);
  const [nuevaCiudad, setNuevaCiudad] = useState({
    nombre_ciudad: "",
    costo_transporte: "",
    estado: "Activo",
  });

  const cargarAdmins = async () => {
    try {
      const response = await api.get("/admin");
      setAdmins(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error al cargar administradores:", error);
    }
  };

  const cargarCiudades = async () => {
    try {
      const response = await api.get("/api/ciudades");
      setCiudades(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error al cargar ciudades:", error);
    }
  };

  useEffect(() => {
    cargarAdmins();
    cargarCiudades();
  }, []);

  const handleSaveAdmin = async (e) => {
    e.preventDefault();
    try {
      if (editandoId) {
        await api.put(`/admin/${editandoId}`, nuevoAdmin);
        alert("Administrador actualizado correctamente");
      } else {
        await api.post("/admin", nuevoAdmin);
        alert("Administrador registrado con éxito");
      }
      setNuevoAdmin({ nombre: "", correo: "", usuario: "", contrasena: "", rol: "admin" });
      setEditandoId(null);
      cargarAdmins();
    } catch (error) {
      console.error("Error al guardar administrador:", error);
      alert("Error al procesar la solicitud");
    }
  };

  const handleEditAdmin = (adm) => {
    setEditandoId(adm.id_admin);
    setNuevoAdmin({
      nombre: adm.nombre,
      correo: adm.correo,
      usuario: adm.usuario,
      contrasena: "",
      rol: adm.rol,
    });
  };

  const handleDeleteAdmin = async (id) => {
    if (window.confirm("¿Estás seguro de eliminar este administrador?")) {
      try {
        await api.delete(`/admin/${id}`);
        cargarAdmins();
      } catch (error) {
        console.error("Error al eliminar administrador:", error);
      }
    }
  };

  // Guardar o Actualizar Ciudad
  const handleSaveCiudad = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        id_solicitud:
          solicitud?.id_solicitud ||
          (idSolicitud ? Number(idSolicitud) : null),

        cliente: clientePayload,

        evento: eventoPayload,

        selectedMobiliarioIds:
          selectedMobiliarioIds
            .map(Number)
            .filter(Number.isFinite),

        selectedCocktailIds:
          selectedCocktailIds
            .map(Number)
            .filter(Number.isFinite),

        cotizacion: {
          subtotal:
            subtotal === ""
              ? null
              : Number(subtotal),

          iva:
            iva === ""
              ? null
              : Number(iva),

          costo_extra_coctel:
            extraCocktailCost === ""
              ? null
              : Number(extraCocktailCost),

          costo_extra_mobiliario:
            extraFurnitureCost === ""
              ? null
              : Number(extraFurnitureCost),

          total: Number(total),

          id_modalidad:
            Number(id_modalidad),
        },

        cantidad_cocteles:
          cocktailQuantity === ""
            ? 0
            : Number(cocktailQuantity),
      };

      if (editandoCiudadId) {
        await api.put(`/api/ciudades/${editandoCiudadId}`, payload);
        alert("Ciudad actualizada correctamente");
      } else {
        await api.post("/api/ciudades", payload);
        alert("Ciudad registrada con éxito");
      }

      setNuevaCiudad({ nombre_ciudad: "", costo_transporte: "", estado: "Activo" });
      setEditandoCiudadId(null);
      cargarCiudades();
    } catch (error) {
      console.error("Error al guardar ciudad:", error);
      alert("Error al procesar la solicitud de ciudad");
    }
  };

  const handleEditCiudad = (ciu) => {
    setEditandoCiudadId(ciu.id_ciudad);
    setNuevaCiudad({
      nombre_ciudad: ciu.nombre_ciudad || ciu.nombre,
      costo_transporte: ciu.costo_transporte,
      estado: ciu.estado !== undefined ? ciu.estado : (ciu.disponible !== undefined ? ciu.disponible : "Activo"),
    });
  };

  const handleDeleteCiudad = async (id) => {
    if (window.confirm("¿Estás seguro de eliminar esta ciudad?")) {
      try {
        await api.delete(`/api/ciudades/${id}`);
        cargarCiudades();
      } catch (error) {
        console.error("Error al eliminar ciudad:", error);
      }
    }
  };

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />
      <div className="config-container">
        <header className="config-header">
          <div>
            <h1>Configuración</h1>
            <p className="subtitle">Administra los parámetros del sistema</p>
          </div>
        </header>

        <div className="config-cards-wrapper">
          {/* Gestión de Ciudades */}
          <section className="config-card">
            <div className="card-title-flex">
              <MapPin size={18} color="#1e242d" />
              <h2>Ciudades y Cobertura</h2>
            </div>
            <p className="card-subtitle">
              {editandoCiudadId ? "Editando ciudad seleccionada" : "Añade destinos y costos de transporte específicos"}
            </p>

            <form onSubmit={handleSaveCiudad} className="add-admin-form">
              <div className="grid-3-cols" style={{ gridTemplateColumns: "2fr 2fr 1fr" }}>
                <div>
                  <label>Nombre de Ciudad</label>
                  <input
                    type="text"
                    placeholder="Ej. Guadalajara"
                    value={nuevaCiudad.nombre_ciudad}
                    onChange={(e) =>
                      setNuevaCiudad({ ...nuevaCiudad, nombre_ciudad: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label>Costo Transporte ($)</label>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={nuevaCiudad.costo_transporte}
                    onChange={(e) =>
                      setNuevaCiudad({ ...nuevaCiudad, costo_transporte: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label>Estado</label>
                  <select
                    value={nuevaCiudad.estado}
                    onChange={(e) =>
                      setNuevaCiudad({ ...nuevaCiudad, estado: e.target.value })
                    }
                    style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc" }}
                  >
                    <option value="Activo">Activo</option>
                    <option value="Inactivo">Inactivo</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                <button type="submit" className="btn-add-admin" style={{ flex: 1 }}>
                  {editandoCiudadId ? "Actualizar Ciudad" : "+ Agregar Ciudad"}
                </button>
                {editandoCiudadId && (
                  <button
                    type="button"
                    className="btn-cancelar"
                    onClick={() => {
                      setEditandoCiudadId(null);
                      setNuevaCiudad({ nombre_ciudad: "", costo_transporte: "", estado: "Activo" });
                    }}
                    style={{ padding: "8px 16px" }}
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>

            <div className="admin-list" style={{ marginTop: "16px" }}>
              <h4>Ciudades Registradas</h4>
              <ul>
                {ciudades.map((ciu) => {
                  const nombreCiu = ciu.nombre_ciudad || ciu.nombre;
                  const estadoCiu = ciu.estado !== undefined ? ciu.estado : ciu.disponible;
                  return (
                    <li key={ciu.id_ciudad} className="admin-item" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <strong>{nombreCiu}</strong> — <span>${ciu.costo_transporte} MXN</span> ({estadoCiu === "Activo" ? "Activo" : "Inactivo"})
                      </div>
                      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                        <button
                          onClick={() => handleEditCiudad(ciu)}
                          title="Editar"
                          style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", padding: "4px" }}
                        >
                          <Pencil size={16} color="#475569" />
                        </button>
                        <button
                          onClick={() => handleDeleteCiudad(ciu.id_ciudad)}
                          title="Eliminar"
                          style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", padding: "4px" }}
                        >
                          <Trash2 size={16} color="#ef4444" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          {/* Gestión de Administradores */}
          <section className="config-card">
            <div className="card-title-flex">
              <UserCheck size={18} color="#1e242d" />
              <h2>Gestión de Administradores</h2>
            </div>
            <p className="card-subtitle">
              {editandoId ? "Editando administrador seleccionado" : "Añade o gestiona los usuarios con acceso al panel"}
            </p>

            <form onSubmit={handleSaveAdmin} className="add-admin-form">
              <div className="grid-3-cols">
                <div>
                  <label>Nombre Completo</label>
                  <input
                    type="text"
                    placeholder="Ej. Juan Pérez"
                    value={nuevoAdmin.nombre}
                    onChange={(e) =>
                      setNuevoAdmin({ ...nuevoAdmin, nombre: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label>Correo Electrónico</label>
                  <input
                    type="email"
                    placeholder="correo@barfest.com"
                    value={nuevoAdmin.correo}
                    onChange={(e) =>
                      setNuevoAdmin({ ...nuevoAdmin, correo: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label>Nombre de Usuario</label>
                  <input
                    type="text"
                    placeholder="usuario123"
                    value={nuevoAdmin.usuario}
                    onChange={(e) =>
                      setNuevoAdmin({ ...nuevoAdmin, usuario: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid-3-cols" style={{ marginTop: "12px" }}>
                {!editandoId && (
                  <div>
                    <label>Contraseña</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={nuevoAdmin.contrasena}
                      onChange={(e) =>
                        setNuevoAdmin({ ...nuevoAdmin, contrasena: e.target.value })
                      }
                      required
                    />
                  </div>
                )}
                <div>
                  <label>Rol</label>
                  <select
                    value={nuevoAdmin.rol}
                    onChange={(e) =>
                      setNuevoAdmin({ ...nuevoAdmin, rol: e.target.value })
                    }
                    style={{
                      width: "100%",
                      padding: "8px",
                      borderRadius: "6px",
                      border: "1px solid #ccc"
                    }}
                  >
                    <option value="admin">Administrador</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "16px" }}>
                <button type="submit" className="btn-add-admin" style={{ flex: 1 }}>
                  {editandoId ? "Actualizar Administrador" : "+ Registrar Nuevo Admin"}
                </button>
                {editandoId && (
                  <button
                    type="button"
                    className="btn-cancelar"
                    onClick={() => {
                      setEditandoId(null);
                      setNuevoAdmin({ nombre: "", correo: "", usuario: "", contrasena: "", rol: "admin" });
                    }}
                    style={{ padding: "8px 16px" }}
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>

            <div className="admin-list">
              <h4>Administradores Actuales</h4>
              <ul>
                {admins.map((adm) => (
                  <li key={adm.id_admin} className="admin-item" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <strong>{adm.nombre}</strong> ({adm.usuario}) — <span>{adm.correo}</span>
                    </div>
                    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                      <span className="badge-rol">{adm.rol}</span>
                      <button
                        onClick={() => handleEditAdmin(adm)}
                        title="Editar"
                        style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", padding: "4px" }}
                      >
                        <Pencil size={16} color="#475569" />
                      </button>
                      <button
                        onClick={() => handleDeleteAdmin(adm.id_admin)}
                        title="Eliminar"
                        style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", padding: "4px" }}
                      >
                        <Trash2 size={16} color="#ef4444" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}