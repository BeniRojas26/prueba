import { useState, useEffect } from "react";
import "./Paquetes.css";
import Sidebar from "../../../features/Sidebar/Sidebar";
import api from "../../../api/axios.js";
import { imageUrl } from "../../../api/config";

const ORDEN_JERARQUIA = {
  Básico: 1,
  Medium: 2,
  Premium: 3,
  Diamante: 4,
};

// Íconos SVG
const PackageIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#475569"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m7.5 4.27 9 5.15" />
    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
    <path d="m3.3 7 8.7 5 8.7-5" />
    <path d="M12 22V12" />
  </svg>
);

const EmptyPackageIcon = () => (
  <svg
    width="48"
    height="48"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#94a3b8"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m7.5 4.27 9 5.15" />
    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
    <path d="m3.3 7 8.7 5 8.7-5" />
    <path d="M12 22V12" />
  </svg>
);

const CrownIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#475569"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.3 8.87l5.487.8a.5.5 0 0 1 .277.852l-3.97 3.87 1.05 5.463a.5.5 0 0 1-.726.527L12 18.802l-4.918 2.58a.5.5 0 0 1-.726-.527l1.05-5.463-3.97-3.87a.5.5 0 0 1 .277-.852l5.487-.8 2.862-5.604z" />
  </svg>
);

const EditIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
  </svg>
);

const TrashIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
  </svg>
);

export default function Paquetes() {
  const [activarMenu, setActivarMenu] = useState("paquetes");
  const [paquetes, setPaquetes] = useState([]);
  const [tarifas, setTarifas] = useState({});
  const [modalidades, setModalidades] = useState([]);
  const [tarifasEditadas, setTarifasEditadas] = useState({});
  const [preciosHoraExtraEditados, setPreciosHoraExtraEditados] = useState({});
  const [mostrarModal, setMostrarModal] = useState(false);
  const [editandoTarifas, setEditandoTarifas] = useState(false);
  const [editandoId, setEditandoId] = useState(null);

  const [nuevoPaquete, setNuevoPaquete] = useState({
    nombre_paquete: "Básico",
    descripcion: "",
    color: "#ccebc5",
    precio_bienvenida: "",
    precio_4_horas: "",
    precio_6_horas: "",
    precio_hora_extra: "",
    porcentaje_copeo: "20",
    imagen: null,
    popular: 0,
    estado: "Activo",
  });

  const cargarModalidades = async () => {
    try {
      const response = await api.get("/cotizador/modalidades");
      setModalidades(response.data || []);
      return response.data || [];
    } catch (error) {
      console.error("Error al cargar modalidades:", error);
      return [];
    }
  };

  const obtenerIdModalidad = (nombreModalidades, modsList = modalidades) => {
    const mod = modsList.find((m) =>
      nombreModalidades.some((nombre) =>
        m.nombre?.toLowerCase().includes(nombre.toLowerCase())
      )
    );
    return mod ? mod.id_modalidad : null;
  };

  const cargarPaquetes = async () => {
    try {
      const response = await api.get("/paquetes");

      const paquetesOrdenados = response.data.sort((a, b) => {
        const ordenA = ORDEN_JERARQUIA[a.nombre_paquete] || 99;
        const ordenB = ORDEN_JERARQUIA[b.nombre_paquete] || 99;
        return ordenA - ordenB;
      });

      setPaquetes(paquetesOrdenados);

      // cargar tarifas después de cargar paquetes
      cargarTarifas(paquetesOrdenados);
    } catch (error) {
      console.error("Error al cargar paquetes:", error);
    }
  };

  const crearTarifasIniciales = async (id_paquete, datosFormulario, listaMods) => {
    try {
      const idBienvenida = obtenerIdModalidad(["coctel", "bienvenida"], listaMods);
      const idBarraLibre = obtenerIdModalidad(["barra", "libre"], listaMods);

      const precioBienvenida = Number(datosFormulario.precio_bienvenida) || 0;
      const precio4Horas = Number(datosFormulario.precio_4_horas) || 0;
      const precio6Horas = Number(datosFormulario.precio_6_horas) || 0;

      const tarifasIniciales = [
        // Modalidad: Cóctel de bienvenida
        { id_paquete, id_modalidad: idBienvenida, horas: 0, precio: precioBienvenida },

        // Modalidad: Barra libre
        { id_paquete, id_modalidad: idBarraLibre, horas: 3, precio: 0 },
        { id_paquete, id_modalidad: idBarraLibre, horas: 4, precio: precio4Horas },
        { id_paquete, id_modalidad: idBarraLibre, horas: 5, precio: 0 },
        { id_paquete, id_modalidad: idBarraLibre, horas: 6, precio: precio6Horas },
        { id_paquete, id_modalidad: idBarraLibre, horas: 7, precio: 0 },
        { id_paquete, id_modalidad: idBarraLibre, horas: 8, precio: 0 },
        { id_paquete, id_modalidad: idBarraLibre, horas: 9, precio: 0 },
        { id_paquete, id_modalidad: idBarraLibre, horas: 10, precio: 0 },
      ];

      if (!idBienvenida || !idBarraLibre) {
        throw new Error("No se encontraron las modalidades necesarias para crear las tarifas.");
      }

      await api.post(`/tarifas/${id_paquete}`, tarifasIniciales);
    } catch (error) {
      console.error("Error creando tarifas:", error);
    }
  };

  const cargarTarifas = async (listaPaquetes) => {
    try {
      const tarifasTemp = {};

      for (const paquete of listaPaquetes) {
        const response = await api.get(`/tarifas/${paquete.id_paquete}`);

        tarifasTemp[paquete.id_paquete] = Array.isArray(response.data)
          ? response.data
          : [];
      }

      setTarifas(tarifasTemp);
    } catch (error) {
      console.error(
        "ERROR CARGANDO TARIFAS:",
        error.response?.data || error
      );

      setTarifas({});
    }
  };

  const cambiarTarifa = (id_paquete, id_modalidad, horas, precio) => {
    setTarifasEditadas((prev) => ({
      ...prev,
      [id_paquete]: {
        ...(prev[id_paquete] || {}),
        [`${id_modalidad}-${horas}`]: {
          id_modalidad,
          horas: Number(horas),
          precio: Number(precio),
        },
      },
    }));
  };

  const guardarTarifas = async (id_paquete) => {
    try {
      const datos = Object.values(tarifasEditadas[id_paquete] || {});

      if (datos.length === 0) {
        return;
      }

      await api.put(`/tarifas/${id_paquete}`, datos);
    } catch (error) {
      console.error(
        "ERROR GUARDANDO TARIFAS:",
        error.response?.data || error
      );
      throw error;
    }
  };

  const cambiarPrecioHoraExtra = (idPaquete, precio) => {
    setPreciosHoraExtraEditados((prev) => ({
      ...prev,
      [idPaquete]: precio,
    }));
  };

  const guardarPrecioHoraExtra = async (paquete) => {
    const nuevoPrecio = preciosHoraExtraEditados[paquete.id_paquete];
    if (nuevoPrecio === undefined) return;

    await api.put(`/paquetes/${paquete.id_paquete}`, {
      nombre_paquete: paquete.nombre_paquete,
      descripcion: paquete.descripcion || "",
      color: paquete.color || "#ffffff",
      precio_bienvenida: paquete.precio_bienvenida || 0,
      precio_4_horas: paquete.precio_4_horas || 0,
      precio_6_horas: paquete.precio_6_horas || 0,
      precio_hora_extra: Number(nuevoPrecio) || 0,
      popular: paquete.popular || 0,
      estado: paquete.estado || "Activo",
    });
  };

  const cancelarEdicionTarifas = () => {
    setTarifasEditadas({});
    setPreciosHoraExtraEditados({});
    setEditandoTarifas(false);
  };

  const guardarPaquete = async (e) => {
    e.preventDefault();

    if (nuevoPaquete.imagen && !["image/jpeg", "image/png", "image/webp"].includes(nuevoPaquete.imagen.type)) {
      alert("Selecciona una imagen PNG, JPG/JPEG o WEBP.");
      return;
    }

    if (nuevoPaquete.imagen && nuevoPaquete.imagen.size > 4 * 1024 * 1024) {
      alert("La imagen no puede superar 4 MB.");
      return;
    }

    const formData = new FormData();
    formData.append("nombre_paquete", nuevoPaquete.nombre_paquete);
    formData.append("descripcion", nuevoPaquete.descripcion);
    formData.append("color", nuevoPaquete.color);
    formData.append(
      "precio_bienvenida",
      Number(nuevoPaquete.precio_bienvenida) || 0
    );
    formData.append("precio_4_horas", Number(nuevoPaquete.precio_4_horas) || 0);
    formData.append("precio_6_horas", Number(nuevoPaquete.precio_6_horas) || 0);
    formData.append(
      "precio_hora_extra",
      Number(nuevoPaquete.precio_hora_extra) || 0
    );
    formData.append(
      "porcentaje_copeo",
      Number(nuevoPaquete.porcentaje_copeo) || 0
    );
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
        const response = await api.post("/paquetes", formData, config);
        const nuevoIdPaquete = response.data.id_paquete || response.data.id;

        const modsList = modalidades.length > 0 ? modalidades : await cargarModalidades();
        await crearTarifasIniciales(nuevoIdPaquete, nuevoPaquete, modsList);
      }

      setMostrarModal(false);
      limpiarFormulario();
      cargarPaquetes();
    } catch (error) {
      console.error("Error al guardar paquete:", error.response?.data || error);
      alert(
        editandoId ? "Error al actualizar paquete" : "Error al crear paquete"
      );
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
      color: paquete.color || "#ffffff",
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
      color: "#ccebc5",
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
    const inicializar = async () => {
      await cargarModalidades();
      await cargarPaquetes();
    };
    inicializar();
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
              <p>
                Los paquetes registrados en la base de datos aparecerán aquí.
              </p>
            </div>
          ) : (
            <div className="paquetes-grid">
              {paquetes.map((paquete) => {
                return (
                  <div
                    key={paquete.id_paquete}
                    className="paquete-card"
                    style={{
                      backgroundColor: paquete.color || "#ffffff",
                    }}
                  >
                    <div className="paquete-img-container">
                      {paquete.imagen ? (
                        <img
                          src={imageUrl(paquete.imagen)}
                          alt={paquete.nombre_paquete}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        <span style={{ fontSize: "12px", color: "#888" }}>
                          Sin imagen
                        </span>
                      )}
                    </div>

                    <div className="paquete-content">
                      <h2 className="paquete-title">
                        {paquete.nombre_paquete}
                      </h2>
                      <p className="paquete-description">
                        {paquete.descripcion}
                      </p>

                      <div className="paquete-price-block">
                        <p>
                          <strong>Bienvenida:</strong> $
                          {paquete.precio_bienvenida || 0}
                        </p>
                        <p>
                          <strong>4 Horas:</strong> $
                          {paquete.precio_4_horas || 0}
                        </p>
                        <p>
                          <strong>6 Horas:</strong> $
                          {paquete.precio_6_horas || 0}
                        </p>
                        <p>
                          <strong>Hora extra:</strong> $
                          {paquete.precio_hora_extra || 0}
                        </p>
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

        {/* TABLA DE TARIFAS UNIFICADA */}
        <div className="tarifas-card-container">
          <div className="tarifas-header-text">
            <h2>Tabla de Tarifas</h2>
            <p>
              Consulta los precios de cada paquete según las horas de servicio.
            </p>
          </div>

          <div className="tarifas-table-wrapper">
            <table className="tarifas-table-modern">
              <thead>
                <tr>
                  <th>
                    <div className="th-content">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      HORAS DE SERVICIO
                    </div>
                  </th>
                  {["Básico", "Medium", "Premium", "Diamante"].map(
                    (catName) => {
                      return (
                        <th key={catName}>
                          <div className="th-content">
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                            </svg>
                            COCTELERÍA {catName.toUpperCase()}
                          </div>
                        </th>
                      );
                    }
                  )}
                </tr>
              </thead>
              <tbody>
                {/* Fila Bienvenida */}
                <tr>
                  <td className="col-hora">Bienvenida (PIEZAS)</td>
                  {["Básico", "Medium", "Premium", "Diamante"].map(
                    (catName) => {
                      const pkg = paquetes.find(
                        (p) =>
                          p.nombre_paquete.toLowerCase() ===
                          catName.toLowerCase()
                      );
                      if (!pkg) return <td key={catName}>$0.00</td>;

                      const idBienvenida = obtenerIdModalidad(["coctel", "bienvenida"]);
                      const tarifa = tarifas[pkg.id_paquete]?.find(
                        (t) =>
                          Number(t.horas) === 0 &&
                          (idBienvenida ? Number(t.id_modalidad) === Number(idBienvenida) : true)
                      );
                      const valorCalculado = Number(tarifa?.precio ?? pkg.precio_bienvenida ?? 0);

                      return (
                        <td key={catName}>
                          {editandoTarifas ? (
                            <input
                              type="number"
                              value={
                                tarifasEditadas[pkg.id_paquete]?.[`${idBienvenida}-0`]?.precio ??
                                valorCalculado
                              }
                              onChange={(e) =>
                                cambiarTarifa(
                                  pkg.id_paquete,
                                  idBienvenida,
                                  0,
                                  e.target.value
                                )
                              }
                            />
                          ) : (
                            `$${valorCalculado.toFixed(2)}`
                          )}
                        </td>
                      );
                    }
                  )}
                </tr>

                {/* Filas de 3 a 10 Horas */}
                {[3, 4, 5, 6, 7, 8, 9, 10].map((hora) => {
                  const esDestacada = hora === 4 || hora === 6;
                  const idBarraLibre = obtenerIdModalidad(["barra", "libre"]);

                  return (
                    <tr
                      key={hora}
                      className={esDestacada ? "row-destacada" : ""}
                    >
                      <td className="col-hora">
                        {hora} {hora === 1 ? "Hora" : "Horas"}
                      </td>
                      {["Básico", "Medium", "Premium", "Diamante"].map(
                        (catName) => {
                          const pkg = paquetes.find(
                            (p) =>
                              p.nombre_paquete.toLowerCase() ===
                              catName.toLowerCase()
                          );
                          if (!pkg) return <td key={catName}>$0.00</td>;

                          // Lectura general desde tarifas_paquetes sin excluir 4 ni 6 horas
                          const tarifa = tarifas[pkg.id_paquete]?.find(
                            (t) =>
                              Number(t.horas) === Number(hora) &&
                              (idBarraLibre ? Number(t.id_modalidad) === Number(idBarraLibre) : true)
                          );

                          const valorCalculado = Number(tarifa?.precio || 0);

                          return (
                            <td key={catName}>
                              {editandoTarifas ? (
                                <input
                                  type="number"
                                  value={
                                    tarifasEditadas[pkg.id_paquete]?.[`${idBarraLibre}-${hora}`]?.precio ??
                                    valorCalculado
                                  }
                                  onChange={(e) =>
                                    cambiarTarifa(
                                      pkg.id_paquete,
                                      idBarraLibre,
                                      hora,
                                      e.target.value
                                    )
                                  }
                                />
                              ) : (
                                `$${valorCalculado.toFixed(2)}`
                              )}
                            </td>
                          );
                        }
                      )}
                    </tr>
                  );
                })}
              </tbody>
              {/* Pie de tabla: Hora Extra */}
              <tfoot>
                <tr className="row-footer-extra">
                  <td className="col-hora">
                    <div
                      className="th-content"
                      style={{ justifyContent: "flex-start" }}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      HORA EXTRA
                    </div>
                  </td>
                  {["Básico", "Medium", "Premium", "Diamante"].map(
                    (catName) => {
                      const pkg = paquetes.find(
                        (p) =>
                          p.nombre_paquete.toLowerCase() ===
                          catName.toLowerCase()
                      );
                      const valorCalculado = Number(
                        preciosHoraExtraEditados[pkg?.id_paquete] ??
                          pkg?.precio_hora_extra ??
                          0
                      );

                      return (
                        <td key={catName}>
                          {editandoTarifas && pkg ? (
                            <input
                              type="number"
                              value={valorCalculado}
                              onChange={(e) =>
                                cambiarPrecioHoraExtra(
                                  pkg.id_paquete,
                                  e.target.value
                                )
                              }
                            />
                          ) : (
                            `$${valorCalculado.toFixed(2)}`
                          )}
                        </td>
                      );
                    }
                  )}
                </tr>
              </tfoot>
            </table>
            {!editandoTarifas ? (
              <button
                onClick={() => setEditandoTarifas(true)}
                className="btn-editar-tarifas"
              >
                <EditIcon />
                Editar tarifas
              </button>
            ) : (
              <div className="tarifas-actions">
                <button
                  onClick={cancelarEdicionTarifas}
                  className="btn-cancelar-tarifas"
                >
                  Cancelar
                </button>

                <button
                  className="btn-guardar-tarifas"
                  onClick={async () => {
                    try {
                      for (const pkg of paquetes) {
                        await guardarTarifas(pkg.id_paquete);
                        await guardarPrecioHoraExtra(pkg);
                      }

                      alert("Tarifas actualizadas correctamente");

                      setEditandoTarifas(false);
                      setTarifasEditadas({});
                      setPreciosHoraExtraEditados({});

                      await cargarPaquetes();
                    } catch (error) {
                      console.error(
                        "ERROR AL GUARDAR TODAS LAS TARIFAS:",
                        error
                      );

                      alert("Error al actualizar tarifas");
                    }
                  }}
                >
                  Guardar cambios
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* MODAL NUEVO / EDITAR PAQUETE */}
      {mostrarModal && (
        <div className="modal-overlay">
          <div className="modal-content-p">
            <div className="modal-header-p">
              <h2>{editandoId ? "Editar Paquete" : "Nuevo Paquete"}</h2>
              <button
                className="close-btn"
                onClick={() => setMostrarModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={guardarPaquete} className="modal-form-p">
              <div className="form-group-p">
                <label htmlFor="nombre-paquete-select">Tipo de paquete</label>
                <input
                  type="text"
                  id="nombre-paquete"
                  value={nuevoPaquete.nombre_paquete}
                  onChange={(e) =>
                    setNuevoPaquete({
                      ...nuevoPaquete,
                      nombre_paquete: e.target.value,
                    })
                  }
                  placeholder="Nombre del paquete"
                  required
                />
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
                <label>Color del paquete</label>

                <div className="color-selector-p">
                  <input
                    type="color"
                    value={
                      /^#[0-9A-Fa-f]{6}$/.test(nuevoPaquete.color)
                        ? nuevoPaquete.color
                        : "#ffffff"
                    }
                    onChange={(e) =>
                      setNuevoPaquete((prev) => ({
                        ...prev,
                        color: e.target.value.toUpperCase(),
                      }))
                    }
                  />

                  <input
                    type="text"
                    value={nuevoPaquete.color}
                    onChange={(e) => {
                      let valor = e.target.value.toUpperCase();

                      if (valor && !valor.startsWith("#")) {
                        valor = "#" + valor;
                      }

                      // Solo permitir # + máximo 6 caracteres hexadecimales
                      if (/^#[0-9A-F]{0,6}$/.test(valor)) {
                        setNuevoPaquete((prev) => ({
                          ...prev,
                          color: valor,
                        }));
                      }
                    }}
                    placeholder="#CCEBC5"
                    maxLength={7}
                  />

                  <span
                    style={{
                      width: "30px",
                      height: "30px",
                      borderRadius: "6px",
                      backgroundColor: /^#[0-9A-Fa-f]{6}$/.test(nuevoPaquete.color)
                        ? nuevoPaquete.color
                        : "#ffffff",
                      border: "1px solid #ccc",
                      display: "inline-block",
                    }}
                  />

                  <span>{nuevoPaquete.color}</span>
                </div>
              </div>

              <div className="form-group-p">
                <label>Imagen del Paquete</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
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
