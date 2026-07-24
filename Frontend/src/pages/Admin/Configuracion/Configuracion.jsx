import React, { useState } from "react";
import "./Configuracion.css";
import Sidebar from "../../../components/Sidebar/Sidebar";

export default function Configuracion() {
  const [activarMenu, setActivarMenu] = useState("eventos");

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

  // Estado para la sección de Nuevos Administradores
  const [admins, setAdmins] = useState([
    {
      id: 1,
      nombre: "Administrador",
      email: "admin@barfest.com",
      rol: "Super Admin",
    },
  ]);
  const [nuevoAdmin, setNuevoAdmin] = useState({
    nombre: "",
    email: "",
    password: "",
  });

  // Manejar creación de admin
  const handleAddAdmin = (e) => {
    e.preventDefault();
    if (!nuevoAdmin.nombre || !nuevoAdmin.email) return;

    setAdmins([
      ...admins,
      {
        id: Date.now(),
        nombre: nuevoAdmin.nombre,
        email: nuevoAdmin.email,
        rol: "Admin",
      },
    ]);
    setNuevoAdmin({ nombre: "", email: "", password: "" });
    alert("¡Nuevo administrador registrado exitosamente!");
  };

  const handleSaveAll = () => {
    alert("¡Configuración guardada correctamente!");
  };

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />
      <div className="config-container">
        {/* Encabezado */}
        <header className="config-header">
          <div>
            <h1>Configuración</h1>
            <p>Administra los parámetros del sistema</p>
          </div>
          <button className="btn-guardar-principal" onClick={handleSaveAll}>
            Guardar cambios
          </button>
        </header>

        <div className="config-cards-wrapper">
          {/* Card 1: % IVA */}
          <section className="config-card">
            <h2>% IVA</h2>
            <p className="card-subtitle">Porcentaje de IVA</p>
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
              <h2>$ Meses sin intereses</h2>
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
            <h2>🚚 Transporte</h2>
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
            <h2>🕒 Horas de servicio</h2>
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
            <h2>📦 Precios de Paquetes</h2>
            <div className="paquetes-dark-list">
              {/* Básico */}
              <div className="paquete-dark-item">
                <h3>Basico</h3>
                <div className="grid-2-cols">
                  <div>
                    <label>Precio Base</label>
                    <div className="input-dark">
                      <span>$</span>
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
                      <span>MXN</span>
                    </div>
                  </div>
                  <div>
                    <label>Por Persona</label>
                    <div className="input-dark">
                      <span>$</span>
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
                      <span>MXN</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Medium */}
              <div className="paquete-dark-item">
                <h3>Medium</h3>
                <div className="grid-2-cols">
                  <div>
                    <label>Precio Base</label>
                    <div className="input-dark">
                      <span>$</span>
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
                      <span>MXN</span>
                    </div>
                  </div>
                  <div>
                    <label>Por Persona</label>
                    <div className="input-dark">
                      <span>$</span>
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
                      <span>MXN</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Premium */}
              <div className="paquete-dark-item">
                <h3>Premium</h3>
                <div className="grid-2-cols">
                  <div>
                    <label>Precio Base</label>
                    <div className="input-dark">
                      <span>$</span>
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
                      <span>MXN</span>
                    </div>
                  </div>
                  <div>
                    <label>Por Persona</label>
                    <div className="input-dark">
                      <span>$</span>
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
                      <span>MXN</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Card 6: NUEVO - Gestión de Administradores */}
          <section className="config-card">
            <h2>👤 Gestión de Administradores</h2>
            <p className="card-subtitle">
              Añade o gestiona los usuarios con acceso al panel
            </p>

            <form onSubmit={handleAddAdmin} className="add-admin-form">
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
                    placeholder="admin@barfest.com"
                    value={nuevoAdmin.email}
                    onChange={(e) =>
                      setNuevoAdmin({ ...nuevoAdmin, email: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label>Contraseña Temporal</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={nuevoAdmin.password}
                    onChange={(e) =>
                      setNuevoAdmin({ ...nuevoAdmin, password: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn-add-admin">
                + Registrar Nuevo Admin
              </button>
            </form>

            {/* Lista de admins existentes */}
            <div className="admin-list">
              <h4>Administradores Actuales</h4>
              <ul>
                {admins.map((adm) => (
                  <li key={adm.id} className="admin-item">
                    <div>
                      <strong>{adm.nombre}</strong> — <span>{adm.email}</span>
                    </div>
                    <span className="badge-rol">{adm.rol}</span>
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
