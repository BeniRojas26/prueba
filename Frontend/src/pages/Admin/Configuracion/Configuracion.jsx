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

const MapPinIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1e242d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
    <circle cx="12" cy="10" r="3"></circle>
  </svg>
);

export default function Configuracion() {
  const [activarMenu, setActivarMenu] = useState("configuracion");

  // Estados generales
  const [iva, setIva] = useState(16);
  const [msiHabilitado, setMsiHabilitado] = useState(true);
  const [msi, setMsi] = useState({ tres: 5, seis: 8, doce: 12 });
  const [transporte, setTransporte] = useState({ tarifaBase: 1500, costoKm: 25 });
  const [horas, setHoras] = useState({ minimo: 3, maximo: 10 });
  const [paquetes, setPaquetes] = useState({
    basico: { base: 8000, porPersona: 150 },
    medium: { base: 15000, porPersona: 200 },
    premium: { base: 25000, porPersona: 280 },
  });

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

  // Estado Ciudades (estado por defecto en 1 para Activo)
  const [ciudades, setCiudades] = useState([]);
  const [editandoCiudadId, setEditandoCiudadId] = useState(null);
  const [nuevaCiudad, setNuevaCiudad] = useState({
    nombre_ciudad: "",
    costo_transporte: "",
    estado: 1,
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
        nombre_ciudad: nuevaCiudad.nombre_ciudad,
        costo_transporte: Number(nuevaCiudad.costo_transporte),
        estado: Number(nuevaCiudad.estado),
      };

      if (editandoCiudadId) {
        await api.put(`/api/ciudades/${editandoCiudadId}`, payload);
        alert("Ciudad actualizada correctamente");
      } else {
        await api.post("/api/ciudades", payload);
        alert("Ciudad registrada con éxito");
      }

      setNuevaCiudad({ nombre_ciudad: "", costo_transporte: "", estado: 1 });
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
      estado: ciu.estado !== undefined ? Number(ciu.estado) : (ciu.disponible !== undefined ? Number(ciu.disponible) : 1),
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

  const handleSaveAll = () => {
    alert("¡Configuración general guardada correctamente!");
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
              <input type="number" value={iva} onChange={(e) => setIva(e.target.value)} />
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

          {/* Card NUEVA: Gestión de Ciudades */}
          <section className="config-card">
            <div className="card-title-flex">
              <MapPinIcon />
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
                      setNuevaCiudad({ ...nuevaCiudad, estado: Number(e.target.value) })
                    }
                    style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc" }}
                  >
                    <option value={1}>Activo</option>
                    <option value={0}>Inactivo</option>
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
                      setNuevaCiudad({ nombre_ciudad: "", costo_transporte: "", estado: 1 });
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
                        <strong>{nombreCiu}</strong> — <span>${ciu.costo_transporte} MXN</span> ({estadoCiu === 1 ? "Activo" : "Inactivo"})
                      </div>
                      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                        <button onClick={() => handleEditCiudad(ciu)} style={{ background: "none", border: "none", cursor: "pointer" }}>✏️</button>
                        <button onClick={() => handleDeleteCiudad(ciu.id_ciudad)} style={{ background: "none", border: "none", cursor: "pointer" }}>🗑️</button>
                      </div>
                    </li>
                  );
                })}
              </ul>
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

          {/* Card 6: Gestión de Administradores */}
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