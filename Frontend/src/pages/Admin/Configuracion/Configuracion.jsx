import { useState, useEffect } from "react";
import "./Configuracion.css";
import Sidebar from "../../../features/Sidebar/Sidebar";
import api from "../../../api/axios.js";

// Componentes de Iconos SVG
const PercentIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1e242d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="5" x2="5" y2="19"></line>
    <circle cx="6.5" cy="6.5" r="2.5"></circle>
    <circle cx="17.5" cy="17.5" r="2.5"></circle>
  </svg>
);

const CreditCardIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1e242d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
    <line x1="1" y1="10" x2="23" y2="10"></line>
  </svg>
);

const TruckIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1e242d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13"></rect>
    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
    <circle cx="5.5" cy="18.5" r="2.5"></circle>
    <circle cx="18.5" cy="18.5" r="2.5"></circle>
  </svg>
);

const ClockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1e242d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <polyline points="12 6 12 12 16 14"></polyline>
  </svg>
);

const PackageIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1e242d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line>
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
    <line x1="12" y1="22.08" x2="12" y2="12"></line>
  </svg>
);

const UserCheckIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1e242d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
    <circle cx="8.5" cy="7" r="4"></circle>
    <polyline points="17 11 19 13 23 9"></polyline>
  </svg>
);

export default function Configuracion() {
  const [activarMenu, setActivarMenu] = useState("configuracion");

  // Estados para los parámetros generales
  const [iva, setIva] = useState(16);
  const [msiHabilitado, setMsiHabilitado] = useState(true);
  const [msi, setMsi] = useState({ tres: 5, seis: 8, doce: 12 });
  const [transporte, setTransporte] = useState({
    tarifaBase: 1500,
    costoKm: 25,
  });
  const [horas, setHoras] = useState({ minimo: 3, maximo: 10 });

  // Precios de paquetes
  const [paquetes, setPaquetes] = useState({
    basico: { base: 8000, porPersona: 150 },
    medium: { base: 15000, porPersona: 200 },
    premium: { base: 25000, porPersona: 280 },
  });

  // Estado para la sección de Administradores (CRUD)
  const [admins, setAdmins] = useState([]);
  const [editandoId, setEditandoId] = useState(null);
  const [nuevoAdmin, setNuevoAdmin] = useState({
    nombre: "",
    correo: "",
    usuario: "",
    contrasena: "",
    rol: "admin",
  });

  // Cargar administradores desde el backend
  const cargarAdmins = async () => {
    try {
      const response = await api.get("/admin");
      const data = Array.isArray(response.data) ? response.data : [];
      setAdmins(data);
    } catch (error) {
      console.error("Error al cargar administradores:", error);
    }
  };

  useEffect(() => {
    cargarAdmins();
  }, []);

  // Manejar creación o actualización de admin
  const handleSaveAdmin = async (e) => {
    e.preventDefault();
    console.log("Guardando admin", nuevoAdmin, "editar", editandoId);

    const usuarioDuplicado = admins.some(
      (adm) => adm.usuario === nuevoAdmin.usuario && adm.id_admin !== editandoId
    );
    const correoDuplicado = admins.some(
      (adm) => adm.correo === nuevoAdmin.correo && adm.id_admin !== editandoId
    );

    if (usuarioDuplicado || correoDuplicado) {
      const mensajes = [];
      if (usuarioDuplicado) mensajes.push("usuario");
      if (correoDuplicado) mensajes.push("correo");
      alert(`No se puede guardar. Ya existe un administrador con ese ${mensajes.join(" y ")}.`);
      return;
    }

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
      console.error("Error response data:", error.response?.data);
      console.error("Error response status:", error.response?.status);
      const backendError = error.response?.data?.message || error.response?.data || error.message;
      alert(`Error al procesar la solicitud: ${backendError}`);
    }
  };

  const handleEditAdmin = (adm) => {
    setEditandoId(adm.id_admin);
    setNuevoAdmin({
      nombre: adm.nombre,
      correo: adm.correo,
      usuario: adm.usuario,
      contrasena: "", // No exponemos la contraseña al editar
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
        alert("Error al eliminar");
      }
    }
  };

  const handleSaveAll = () => {
    alert("¡Configuración general guardada correctamente!");
  };

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />
      <div className="config-container">
        {/* Encabezado */}
        <header className="config-header">
          <div>
            <h1>Configuración</h1>
            <p className="subtitle">Administra los parámetros del sistema</p>
          </div>
          <button className="btn-guardar-principal" onClick={handleSaveAll}>
            Guardar cambios
          </button>
        </header>

        <div className="config-cards-wrapper">
          {/* Card 1: % IVA */}
          <section className="config-card">
            <div className="card-title-flex">
              <PercentIcon />
              <h2>% IVA</h2>
            </div>
            <p className="card-subtitle">Porcentaje de IVA aplicado en cotizaciones</p>
            <div className="input-with-unit width-small">
              <input
                type="number"
                value={iva}
                onChange={(e) => setIva(e.target.value)}
              />
              <span className="unit">%</span>
            </div>
          </section>

          {/* Card 2: Meses Sin Intereses */}
          <section className="config-card">
            <div className="card-header-toggle">
              <div className="card-title-flex">
                <CreditCardIcon />
                <h2>Meses sin intereses</h2>
              </div>
              <label className="toggle-switch">
                <span className="toggle-label">Habilitar MSI</span>
                <input
                  type="checkbox"
                  checked={msiHabilitado}
                  onChange={(e) => setMsiHabilitado(e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>

            <div className="grid-3-cols">
              <div>
                <label>3 Meses</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={msi.tres}
                    onChange={(e) => setMsi({ ...msi, tres: e.target.value })}
                  />
                  <span className="unit">% comisión</span>
                </div>
              </div>
              <div>
                <label>6 Meses</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={msi.seis}
                    onChange={(e) => setMsi({ ...msi, seis: e.target.value })}
                  />
                  <span className="unit">% comisión</span>
                </div>
              </div>
              <div>
                <label>12 Meses</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={msi.doce}
                    onChange={(e) => setMsi({ ...msi, doce: e.target.value })}
                  />
                  <span className="unit">% comisión</span>
                </div>
              </div>
            </div>
          </section>

          {/* Card 3: Transporte */}
          <section className="config-card">
            <div className="card-title-flex mb-16">
              <TruckIcon />
              <h2>Transporte</h2>
            </div>
            <div className="grid-2-cols">
              <div>
                <label>Tarifa Base</label>
                <div className="input-with-unit">
                  <span className="unit-left">$</span>
                  <input
                    type="number"
                    value={transporte.tarifaBase}
                    onChange={(e) =>
                      setTransporte({
                        ...transporte,
                        tarifaBase: e.target.value,
                      })
                    }
                  />
                  <span className="unit">MXN</span>
                </div>
              </div>
              <div>
                <label>Costo por Km</label>
                <div className="input-with-unit">
                  <span className="unit-left">$</span>
                  <input
                    type="number"
                    value={transporte.costoKm}
                    onChange={(e) =>
                      setTransporte({ ...transporte, costoKm: e.target.value })
                    }
                  />
                  <span className="unit">MXN/km</span>
                </div>
              </div>
            </div>
          </section>

          {/* Card 4: Horas de servicio */}
          <section className="config-card">
            <div className="card-title-flex mb-16">
              <ClockIcon />
              <h2>Horas de servicio</h2>
            </div>
            <div className="grid-2-cols">
              <div>
                <label>Mínimo de Horas</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={horas.minimo}
                    onChange={(e) =>
                      setHoras({ ...horas, minimo: e.target.value })
                    }
                  />
                  <span className="unit">horas</span>
                </div>
              </div>
              <div>
                <label>Máximo de Horas</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={horas.maximo}
                    onChange={(e) =>
                      setHoras({ ...horas, maximo: e.target.value })
                    }
                  />
                  <span className="unit">horas</span>
                </div>
              </div>
            </div>
          </section>

          {/* Card 5: Precios de Paquetes */}
          <section className="config-card">
            <div className="card-title-flex mb-16">
              <PackageIcon />
              <h2>Precios de Paquetes</h2>
            </div>
            <div className="paquetes-clean-list">
              {/* Básico */}
              <div className="paquete-clean-item">
                <h3>Básico</h3>
                <div className="grid-2-cols">
                  <div>
                    <label>Precio Base</label>
                    <div className="input-with-unit">
                      <span className="unit-left">$</span>
                      <input
                        type="number"
                        value={paquetes.basico.base}
                        onChange={(e) =>
                          setPaquetes({
                            ...paquetes,
                            basico: {
                              ...paquetes.basico,
                              base: e.target.value,
                            },
                          })
                        }
                      />
                      <span className="unit">MXN</span>
                    </div>
                  </div>
                  <div>
                    <label>Por Persona</label>
                    <div className="input-with-unit">
                      <span className="unit-left">$</span>
                      <input
                        type="number"
                        value={paquetes.basico.porPersona}
                        onChange={(e) =>
                          setPaquetes({
                            ...paquetes,
                            basico: {
                              ...paquetes.basico,
                              porPersona: e.target.value,
                            },
                          })
                        }
                      />
                      <span className="unit">MXN</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Medium */}
              <div className="paquete-clean-item">
                <h3>Medium</h3>
                <div className="grid-2-cols">
                  <div>
                    <label>Precio Base</label>
                    <div className="input-with-unit">
                      <span className="unit-left">$</span>
                      <input
                        type="number"
                        value={paquetes.medium.base}
                        onChange={(e) =>
                          setPaquetes({
                            ...paquetes,
                            medium: {
                              ...paquetes.medium,
                              base: e.target.value,
                            },
                          })
                        }
                      />
                      <span className="unit">MXN</span>
                    </div>
                  </div>
                  <div>
                    <label>Por Persona</label>
                    <div className="input-with-unit">
                      <span className="unit-left">$</span>
                      <input
                        type="number"
                        value={paquetes.medium.porPersona}
                        onChange={(e) =>
                          setPaquetes({
                            ...paquetes,
                            medium: {
                              ...paquetes.medium,
                              porPersona: e.target.value,
                            },
                          })
                        }
                      />
                      <span className="unit">MXN</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Premium */}
              <div className="paquete-clean-item">
                <h3>Premium</h3>
                <div className="grid-2-cols">
                  <div>
                    <label>Precio Base</label>
                    <div className="input-with-unit">
                      <span className="unit-left">$</span>
                      <input
                        type="number"
                        value={paquetes.premium.base}
                        onChange={(e) =>
                          setPaquetes({
                            ...paquetes,
                            premium: {
                              ...paquetes.premium,
                              base: e.target.value,
                            },
                          })
                        }
                      />
                      <span className="unit">MXN</span>
                    </div>
                  </div>
                  <div>
                    <label>Por Persona</label>
                    <div className="input-with-unit">
                      <span className="unit-left">$</span>
                      <input
                        type="number"
                        value={paquetes.premium.porPersona}
                        onChange={(e) =>
                          setPaquetes({
                            ...paquetes,
                            premium: {
                              ...paquetes.premium,
                              porPersona: e.target.value,
                            },
                          })
                        }
                      />
                      <span className="unit">MXN</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Card 6: Gestión de Administradores (CRUD Integrado) */}
          <section className="config-card">
            <div className="card-title-flex">
              <UserCheckIcon />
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
                    style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc" }}
                  >
                    <option value="admin">Administrador</option>
                    <option value="superadmin">Super Administrador</option>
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

            {/* Lista de admins existentes */}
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
                      <button onClick={() => handleEditAdmin(adm)} style={{ background: "none", border: "none", cursor: "pointer" }}>✏️</button>
                      <button onClick={() => handleDeleteAdmin(adm.id_admin)} style={{ background: "none", border: "none", cursor: "pointer" }}>🗑️</button>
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