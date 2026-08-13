import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Sidebar from "../../../../features/Sidebar/Sidebar";
import api from "../../../../api/axios";
import {
  ChevronLeft,
  User,
  Phone,
  Mail,
  Calendar,
  Briefcase,
  Users,
  Sparkles,
  ChevronDown,
  ChevronRight,
  Martini,
  MapPin
} from "lucide-react";
import "./CrearEvento.css";

export default function CrearEvento() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  const [activarMenu, setActivarMenu] = useState("Eventos");

  // Form states (controlled inputs to allow visual typing testing)
  const [nombreCliente, setNombreCliente] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [fechaEvento, setFechaEvento] = useState("");
  const [tipoEvento, setTipoEvento] = useState("");
  const [numeroInvitados, setNumeroInvitados] = useState("");
  const [ciudadEvento, setCiudadEvento] = useState("");
  const [cocktailQuantity, setCocktailQuantity] = useState("");

  // Cócteles catalog states
  const [cocteles, setCocteles] = useState([]);
  const [loadingCocteles, setLoadingCocteles] = useState(true);
  const [errorCocteles, setErrorCocteles] = useState(null);
  const [filterPackageId, setFilterPackageId] = useState("todos");
  const [carruselIndex, setCarruselIndex] = useState(0);
  const [selectedCocktailIds, setSelectedCocktailIds] = useState([]);
  const [mobiliarioCarruselIndex, setMobiliarioCarruselIndex] = useState(0);

  // Paquetes states
  const [paquetes, setPaquetes] = useState([]);
  const [loadingPaquetes, setLoadingPaquetes] = useState(true);
  const [errorPaquetes, setErrorPaquetes] = useState(null);
  const [selectedPackageId, setSelectedPackageId] = useState(null);

  // Modality states
  const [selectedModality, setSelectedModality] = useState(null);
  const [selectedHours, setSelectedHours] = useState(null);
  const [modalidades, setModalidades] = useState([]);

  // Mobiliario states
  const [mobiliarios, setMobiliarios] = useState([]);
  const [loadingMobiliarios, setLoadingMobiliarios] = useState(true);
  const [errorMobiliarios, setErrorMobiliarios] = useState(null);
  const [selectedMobiliarioIds, setSelectedMobiliarioIds] = useState([]);

  // Summary and Credential states
  const [subtotal, setSubtotal] = useState("");
  const [iva, setIva] = useState("");
  const [extraCocktailCost, setExtraCocktailCost] = useState("");
  const [extraFurnitureCost, setExtraFurnitureCost] = useState("");
  const [total, setTotal] = useState("");
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");

  const handleSubtotalChange = (val) => {
    if (val === "" || parseFloat(val) >= 0) {
      setSubtotal(val);
    }
  };

  const handleIvaChange = (val) => {
    if (val === "" || parseFloat(val) >= 0) {
      setIva(val);
    }
  };

  const handleExtraCocktailCostChange = (val) => {
    if (val === "" || parseFloat(val) >= 0) {
      setExtraCocktailCost(val);
    }
  };

  const handleExtraFurnitureCostChange = (val) => {
    if (val === "" || parseFloat(val) >= 0) {
      setExtraFurnitureCost(val);
    }
  };

  const handleTotalChange = (val) => {
    if (val === "" || parseFloat(val) >= 0) {
      setTotal(val);
    }
  };

  // Validation
  const isFormValid =
    nombreCliente.trim() !== "" &&
    telefono.trim() !== "" &&
    correo.trim() !== "" &&
    fechaEvento.trim() !== "" &&
    tipoEvento.trim() !== "" &&
    numeroInvitados.trim() !== "" &&
    selectedPackageId !== null &&
    selectedModality !== null &&
    (selectedModality !== "horas" || selectedHours !== null) &&
    total !== "" &&
    usuario.trim() !== "" &&
    (isEditMode || password.trim() !== "");

  const handleCreateEvent = async () => {
    try {
      // Split full name into nombre and apellidos
      const nameParts = nombreCliente.trim().split(" ");
      const nombre = nameParts[0] || "";
      const apellidos = nameParts.slice(1).join(" ") || "";

      // Determine modality ID dynamically from loaded database modalities list
      let id_modalidad = 1; // "Puedes personalizar tu servicio"
      if (selectedModality === "bienvenida") {
        const found = modalidades.find(m => m.id === 4 || String(m.title).toLowerCase().includes("bienvenida"));
        id_modalidad = found ? found.id : 4;
      } else if (selectedModality === "horas") {
        if (parseInt(selectedHours, 10) === 6) {
          const found = modalidades.find(m => m.id === 2 || String(m.title).includes("6"));
          id_modalidad = found ? found.id : 2;
        } else if (parseInt(selectedHours, 10) === 4) {
          const found = modalidades.find(m => m.id === 3 || String(m.title).includes("4"));
          id_modalidad = found ? found.id : 3;
        } else {
          const found = modalidades.find(m => m.id === 1 || String(m.title).toLowerCase().includes("personalizar"));
          id_modalidad = found ? found.id : 1;
        }
      }

      const payload = {
        cliente: {
          nombre,
          apellidos,
          correo: correo.trim(),
          telefono: telefono.trim(),
          usuario: usuario.trim(),
          password: password.trim()
        },
        evento: {
          id_paquete: selectedPackageId,
          fecha_evento: fechaEvento,
          tipo_evento: tipoEvento.trim(),
          numero_personas: parseInt(numeroInvitados, 10),
          horas_servicio: selectedModality === "bienvenida" ? 0 : parseInt(selectedHours, 10),
          ubicacion: ciudadEvento.trim()
        },
        selectedMobiliarioIds,
        selectedCocktailIds,
        cotizacion: {
          subtotal: subtotal === "" ? null : parseFloat(subtotal),
          iva: iva === "" ? null : parseFloat(iva),
          costo_extra_coctel: extraCocktailCost === "" ? null : parseFloat(extraCocktailCost),
          costo_extra_mobiliario: extraFurnitureCost === "" ? null : parseFloat(extraFurnitureCost),
          total: parseFloat(total),
          id_modalidad
        }
      };

      if (isEditMode) {
        const response = await api.put(`/api/eventos-new/actualizar/${id}`, payload);
        
        // Conservar contexto y auto-aprobar la solicitud de cambio correspondiente si existe
        const id_solicitud_cambio = new URLSearchParams(window.location.search).get("id_solicitud_cambio");
        if (id_solicitud_cambio) {
          try {
            await api.put(`/solicitudes-cambio/${id_solicitud_cambio}/estado`, { estado: "aprobada" });
            console.log(`Solicitud de cambio ${id_solicitud_cambio} aprobada automáticamente.`);
          } catch (solError) {
            console.error("Error al actualizar estado de la solicitud:", solError);
          }
        }
        
        alert(response.data?.mensaje || "Evento actualizado exitosamente");
      } else {
        const response = await api.post("/api/eventos-new/crear", payload);
        alert(response.data?.mensaje || "Evento creado exitosamente");
      }
      navigate("/admin/eventos");
    } catch (error) {
      console.error("Error al procesar el evento:", error);
      const errorMsg = error.response?.data?.mensaje || "Hubo un error al intentar procesar el evento.";
      alert(errorMsg);
    }
  };

  const handleMobiliarioToggle = (id) => {
    setSelectedMobiliarioIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleCocktailSelection = (id) => {
    setSelectedCocktailIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    const fetchMobiliarios = async () => {
      try {
        setLoadingMobiliarios(true);
        setErrorMobiliarios(null);
        const response = await api.get("/api/mobiliario");
        const list = response.data || [];
        const activos = list.filter(
          (m) => String(m.disponibilidad || "").toLowerCase() !== "no disponible"
        );
        setMobiliarios(activos);
      } catch (err) {
        console.error("Error al obtener mobiliario:", err);
        setErrorMobiliarios("No se pudieron cargar los mobiliarios.");
      } finally {
        setLoadingMobiliarios(false);
      }
    };
    fetchMobiliarios();
  }, []);

  useEffect(() => {
    const fetchModalidades = async () => {
      try {
        const response = await api.get("/api/barfest_nueva/modalidades");
        setModalidades(response.data || []);
      } catch (err) {
        console.error("Error al obtener modalidades:", err);
      }
    };
    fetchModalidades();
  }, []);

  const handleModalityChange = (modality) => {
    setSelectedModality(modality);
    if (modality !== "horas") {
      setSelectedHours(null);
    }
  };

  const normalizePackageName = (value) =>
    String(value || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/^basica$/, "basico");

  useEffect(() => {
    const fetchPaquetes = async () => {
      try {
        setLoadingPaquetes(true);
        setErrorPaquetes(null);
        const response = await api.get("/api/eventos-new/paquetes");
        const list = response.data || [];
        const activos = list.filter(
          (p) => String(p.estado || "").toLowerCase() === "activo"
        );
        setPaquetes(activos);

        if (activos.length > 0 && !isEditMode) {
          const basico = activos.find(
            (p) => normalizePackageName(p.nombre_paquete) === "basico"
          );
          if (basico) {
            setSelectedPackageId(basico.id_paquete);
          } else {
            setSelectedPackageId(activos[0].id_paquete);
          }
        }
      } catch (err) {
        console.error("Error al obtener paquetes:", err);
        setErrorPaquetes("No se pudieron cargar los paquetes.");
      } finally {
        setLoadingPaquetes(false);
      }
    };
    fetchPaquetes();
  }, []);

  useEffect(() => {
    const fetchCocteles = async () => {
      try {
        setLoadingCocteles(true);
        setErrorCocteles(null);
        const response = await api.get("/api/eventos-new/cocteles");
        setCocteles(response.data || []);
      } catch (err) {
        console.error("Error al obtener cócteles:", err);
        setErrorCocteles("No se pudieron cargar los cócteles.");
      } finally {
        setLoadingCocteles(false);
      }
    };
    fetchCocteles();
  }, []);

  useEffect(() => {
    if (selectedPackageId !== null) {
      setFilterPackageId(selectedPackageId);
      setCarruselIndex(0);
    }
  }, [selectedPackageId]);

  useEffect(() => {
    if (!isEditMode) return;

    const fetchEventDetail = async () => {
      try {
        const response = await api.get(`/api/eventos-new/detalle/${id}`);
        const data = response.data;

        // Cargar datos del cliente
        setNombreCliente(`${data.cliente.nombre || ""} ${data.cliente.apellidos || ""}`.trim());
        setTelefono(data.cliente.telefono || "");
        setCorreo(data.cliente.correo || "");
        setUsuario(data.cliente.usuario || "");
        setPassword(""); // Dejar contraseña vacía por seguridad

        // Cargar datos del evento
        if (data.evento.fecha_evento) {
          setFechaEvento(data.evento.fecha_evento.slice(0, 10));
        }
        setTipoEvento(data.evento.tipo_evento || "");
        setNumeroInvitados(String(data.evento.numero_personas || ""));
        setCiudadEvento(data.evento.ubicacion || "");
        setSelectedPackageId(data.evento.id_paquete);

        // Mapear modalidad y horas
        const id_modalidad = data.cotizacion?.id_modalidad;
        if (id_modalidad === 4) {
          setSelectedModality("bienvenida");
          setSelectedHours(null);
        } else if (id_modalidad === 2) {
          setSelectedModality("horas");
          setSelectedHours("6");
        } else if (id_modalidad === 3) {
          setSelectedModality("horas");
          setSelectedHours("4");
        } else {
          setSelectedModality("personalizar");
          setSelectedHours(null);
        }

        // Cargar mobiliarios y cócteles seleccionados
        setSelectedMobiliarioIds(data.selectedMobiliarioIds || []);
        setSelectedCocktailIds(data.selectedCocktailIds || []);

        // Cargar costos de la cotización
        setSubtotal(data.cotizacion?.subtotal !== null && data.cotizacion?.subtotal !== undefined ? String(data.cotizacion.subtotal) : "");
        setIva(data.cotizacion?.iva !== null && data.cotizacion?.iva !== undefined ? String(data.cotizacion.iva) : "");
        setExtraCocktailCost(data.cotizacion?.costo_extra_coctel !== null && data.cotizacion?.costo_extra_coctel !== undefined ? String(data.cotizacion.costo_extra_coctel) : "");
        setExtraFurnitureCost(data.cotizacion?.costo_extra_mobiliario !== null && data.cotizacion?.costo_extra_mobiliario !== undefined ? String(data.cotizacion.costo_extra_mobiliario) : "");
        setTotal(data.cotizacion?.total !== null && data.cotizacion?.total !== undefined ? String(data.cotizacion.total) : "");

      } catch (err) {
        console.error("Error al cargar detalles del evento para editar:", err);
        alert("Ocurrió un error al cargar los datos del evento.");
      }
    };

    fetchEventDetail();
  }, [id, isEditMode]);

  const coctelesFiltrados = cocteles.filter((c) => {
    if (filterPackageId === "todos") return true;
    return Array.isArray(c.paquetes_ids) && c.paquetes_ids.includes(Number(filterPackageId));
  });

  useEffect(() => {
    if (carruselIndex >= coctelesFiltrados.length && coctelesFiltrados.length > 0) {
      setCarruselIndex(coctelesFiltrados.length - 1);
    }
  }, [coctelesFiltrados.length, carruselIndex]);

  const handleInvitadosChange = (e) => {
    const val = e.target.value;
    // Allow empty value or only positive integers
    if (val === "" || (/^\d+$/.test(val) && parseInt(val, 10) > 0)) {
      setNumeroInvitados(val);
    }
  };

  const handleCocktailQuantityChange = (e) => {
    const val = e.target.value;
    if (val === "" || (/^\d+$/.test(val) && parseInt(val, 10) >= 0)) {
      setCocktailQuantity(val);
    }
  };

  return (
    <div className="admin-container">
      <Sidebar activeMenu={activarMenu} setActiveMenu={setActivarMenu} />

      <div className="dashboard-content">
        {/* Encabezado */}
        <header className="crear-evento-header">
          <button className="back-btn" onClick={() => navigate("/admin/eventos")}>
            <ChevronLeft size={18} />
            <span>Volver a Eventos</span>
          </button>
          <div className="title-section">
            <h1>
              {isEditMode 
                ? (new URLSearchParams(window.location.search).has("id_solicitud_cambio") 
                    ? "Editar Evento (Solicitud de Cambio)" 
                    : "Editar Evento") 
                : "Crear Evento"}
            </h1>
            <p className="subtitle">
              {isEditMode 
                ? (new URLSearchParams(window.location.search).has("id_solicitud_cambio")
                    ? `Atendiendo y modificando detalles del evento #${id}`
                    : `Modificando detalles del evento #${id}`) 
                : "Registra un nuevo evento para un cliente"}
            </p>
          </div>
        </header>

        {/* Contenedor de Layout de Dos Columnas (Preparado) */}
        <div className="crear-evento-layout">
          <div className="crear-evento-main-col">
            {/* Tarjeta Principal de Formulario */}
            <div className="form-card">
              <div className="form-card-header">
                <User size={20} className="header-icon" />
                <h2>Información del Cliente</h2>
              </div>

              <div className="form-grid">
                {/* 1. NOMBRE DEL CLIENTE */}
                <div className="input-field">
                  <label htmlFor="nombre">NOMBRE DEL CLIENTE</label>
                  <div className="input-wrapper">
                    <User size={18} className="input-icon" />
                    <input
                      type="text"
                      id="nombre"
                      className="crear-evento-input"
                      placeholder="Ej. Juan Pérez García"
                      value={nombreCliente}
                      onChange={(e) => setNombreCliente(e.target.value)}
                    />
                  </div>
                </div>

                {/* 2. NÚMERO TELEFÓNICO */}
                <div className="input-field">
                  <label htmlFor="telefono">NÚMERO TELEFÓNICO</label>
                  <div className="input-wrapper">
                    <Phone size={18} className="input-icon" />
                    <input
                      type="tel"
                      id="telefono"
                      className="crear-evento-input"
                      placeholder="Ej. 55 1234 5678"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                    />
                  </div>
                </div>

                {/* 3. CORREO ELECTRÓNICO */}
                <div className="input-field">
                  <label htmlFor="correo">CORREO ELECTRÓNICO</label>
                  <div className="input-wrapper">
                    <Mail size={18} className="input-icon" />
                    <input
                      type="email"
                      id="correo"
                      className="crear-evento-input"
                      placeholder="Ej. correo@ejemplo.com"
                      value={correo}
                      onChange={(e) => setCorreo(e.target.value)}
                    />
                  </div>
                </div>

                {/* 4. FECHA DEL EVENTO */}
                <div className="input-field">
                  <label htmlFor="fecha">FECHA DEL EVENTO</label>
                  <div className="input-wrapper">
                    <Calendar size={18} className="input-icon" />
                    <input
                      type="date"
                      id="fecha"
                      className="crear-evento-input"
                      value={fechaEvento}
                      onChange={(e) => setFechaEvento(e.target.value)}
                    />
                  </div>
                </div>

                {/* 5. TIPO DE EVENTO */}
                <div className="input-field">
                  <label htmlFor="tipo">TIPO DE EVENTO</label>
                  <div className="input-wrapper">
                    <Briefcase size={18} className="input-icon" />
                    <input
                      type="text"
                      id="tipo"
                      className="crear-evento-input"
                      placeholder="Ej. Boda, Cumpleaños, Corporativo"
                      value={tipoEvento}
                      onChange={(e) => setTipoEvento(e.target.value)}
                    />
                  </div>
                </div>

                {/* 6. NÚMERO DE INVITADOS */}
                <div className="input-field">
                  <label htmlFor="invitados">NÚMERO DE INVITADOS</label>
                  <div className="input-wrapper">
                    <Users size={18} className="input-icon" />
                    <input
                      type="number"
                      id="invitados"
                      className="crear-evento-input"
                      placeholder="Ej. 100"
                      min="1"
                      step="1"
                      value={numeroInvitados}
                      onChange={handleInvitadosChange}
                    />
                  </div>
                </div>

                {/* 7. CIUDAD DEL EVENTO */}
                <div className="input-field input-field-full-width-admin">
                  <label htmlFor="ciudad">CIUDAD DEL EVENTO</label>
                  <div className="input-wrapper">
                    <MapPin size={18} className="input-icon" />
                    <input
                      type="text"
                      id="ciudad"
                      className="crear-evento-input"
                      placeholder="Ej. Ciudad de México, Guadalajara, Monterrey"
                      value={ciudadEvento}
                      onChange={(e) => setCiudadEvento(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Tarjeta Selecciona un Paquete */}
            <div className="form-card" style={{ marginTop: "24px" }}>
              <div className="form-card-header">
                <Sparkles size={20} className="header-icon" />
                <h2>Selecciona un paquete</h2>
              </div>

              {loadingPaquetes ? (
                <div className="state-container">
                  <p>Cargando paquetes...</p>
                </div>
              ) : errorPaquetes ? (
                <div className="state-container error">
                  <p>{errorPaquetes}</p>
                </div>
              ) : paquetes.length === 0 ? (
                <div className="state-container empty">
                  <p>No hay paquetes disponibles.</p>
                </div>
              ) : (
                <div className="packages-grid-admin">
                  {paquetes.map((p) => {
                    const isSelected = selectedPackageId === p.id_paquete;

                    return (
                      <div
                        key={p.id_paquete}
                        className={`package-card-admin ${isSelected ? "selected" : ""}`}
                        onClick={() => setSelectedPackageId(p.id_paquete)}
                      >

                        <div className="package-image-admin">
                          <img
                            src={
                              p.imagen
                                ? `http://localhost:4000${p.imagen}`
                                : "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=800"
                            }
                            alt={p.nombre_paquete}
                          />
                        </div>

                        <div className="package-body-admin">
                          <div className="package-title-row-admin">
                            <h3>{p.nombre_paquete}</h3>
                          </div>
                          <p className="package-desc-admin">{p.descripcion}</p>
                          <div className="package-radio-admin">
                            <input
                              type="radio"
                              name="paquete_seleccionado"
                              checked={isSelected}
                              onChange={() => setSelectedPackageId(p.id_paquete)}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Tarjeta Cantidad de Cócteles */}
            <div className="form-card" style={{ marginTop: "24px" }}>
              <div className="form-card-header">
                <Martini size={20} className="header-icon" />
                <h2>Cantidad de cócteles</h2>
              </div>
              <div className="form-card-body-admin" style={{ padding: "8px 0 0 0" }}>
                <p className="card-desc-admin" style={{ fontSize: "13px", color: "#666666", marginBottom: "16px" }}>
                  Escribe la cantidad total de cócteles que deseas incluir en el evento
                </p>
                <div className="input-wrapper">
                  <input
                    type="number"
                    id="cantidad-cocteles"
                    className="crear-evento-input cocktail-qty-input-admin"
                    placeholder="Ej. 150"
                    min="0"
                    step="1"
                    value={cocktailQuantity}
                    onChange={handleCocktailQuantityChange}
                  />
                </div>
              </div>
            </div>

            {/* Tarjeta Cócteles del Paquete */}
            <div className="form-card" style={{ marginTop: "24px" }}>
              <div className="form-card-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Martini size={20} className="header-icon" />
                  <h2>Cócteles del paquete</h2>
                </div>

                <div className="cocktail-filter-container-admin">
                  <span className="filter-label-admin">Filtrar por paquete:</span>
                  <div className="cocktail-filter-select-wrapper-admin">
                    <select
                      className="filter-select-admin"
                      value={filterPackageId}
                      onChange={(e) => {
                        setFilterPackageId(e.target.value);
                        setCarruselIndex(0);
                      }}
                    >
                      <option value="todos">Todos los cócteles</option>
                      {paquetes.map((p) => (
                        <option key={p.id_paquete} value={p.id_paquete}>
                          {p.nombre_paquete}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="filter-select-arrow-admin" />
                  </div>
                </div>
              </div>

              <div className="form-card-body-admin" style={{ padding: "16px 0 0 0" }}>
                {loadingCocteles ? (
                  <div className="state-container">
                    <p>Cargando catálogo de cócteles...</p>
                  </div>
                ) : errorCocteles ? (
                  <div className="state-container error">
                    <p>{errorCocteles}</p>
                  </div>
                ) : coctelesFiltrados.length === 0 ? (
                  <div className="state-container empty">
                    <p>No hay cócteles registrados para este filtro.</p>
                  </div>
                ) : (
                  <div className="cocktails-carousel-section-admin">
                    <div className="carousel-controls-wrapper-admin">
                      <button
                        type="button"
                        className="carousel-arrow-btn-admin prev-btn"
                        disabled={carruselIndex === 0}
                        onClick={() => setCarruselIndex((prev) => Math.max(prev - 1, 0))}
                      >
                        <ChevronLeft size={20} />
                      </button>

                      <div className="carousel-track-container-admin">
                        <div
                          className="carousel-track-admin"
                          style={{
                            transform: `translateX(-${carruselIndex * 246}px)`
                          }}
                        >
                          {coctelesFiltrados.map((c) => {
                            const isSelected = selectedCocktailIds.includes(c.id_coctel);
                            return (
                              <div
                                key={c.id_coctel}
                                className={`cocktail-card-admin ${isSelected ? "selected" : ""}`}
                                onClick={() => toggleCocktailSelection(c.id_coctel)}
                              >
                                <div className="cocktail-img-admin">
                                  <img
                                    src={
                                      c.imagen
                                        ? `http://localhost:4000${c.imagen}`
                                        : "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=300"
                                    }
                                    alt={c.nombre_coctel}
                                  />
                                </div>
                                <div className="cocktail-info-admin">
                                  <h4>{c.nombre_coctel}</h4>
                                  <p className="cocktail-ingredients-admin">{c.ingredientes || "Ingredientes no especificados"}</p>
                                  {c.descripcion && <p className="cocktail-desc-admin">{c.descripcion}</p>}

                                  <div className="cocktail-select-control-admin">
                                    <div className={`cocktail-radio-circle-admin ${isSelected ? "selected" : ""}`} />
                                    <span>{isSelected ? "Seleccionado" : "Seleccionar"}</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <button
                        type="button"
                        className="carousel-arrow-btn-admin next-btn"
                        disabled={carruselIndex >= coctelesFiltrados.length - 1}
                        onClick={() => setCarruselIndex((prev) => Math.min(prev + 1, coctelesFiltrados.length - 1))}
                      >
                        <ChevronRight size={20} />
                      </button>
                    </div>

                    {/* Indicadores de carrusel (dots) */}
                    {coctelesFiltrados.length > 1 && (
                      <div className="carousel-indicators-admin">
                        {coctelesFiltrados.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            className={`indicator-dot-admin ${carruselIndex === idx ? "active" : ""}`}
                            onClick={() => setCarruselIndex(idx)}
                          />
                        ))}
                      </div>
                    )}

                    {/* Contador de seleccionados */}
                    <div className="selected-cocktails-counter-admin">
                      <Martini size={16} className="counter-icon-admin" />
                      <span>
                        {selectedCocktailIds.length === 0
                          ? "Ningún cóctel seleccionado"
                          : selectedCocktailIds.length === 1
                            ? "1 cóctel seleccionado"
                            : `${selectedCocktailIds.length} cócteles seleccionados`}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Tarjeta Selecciona la Modalidad */}
            <div className="form-card" style={{ marginTop: "24px" }}>
              <div className="form-card-header">
                <Calendar size={20} className="header-icon" />
                <h2>Selecciona la modalidad</h2>
              </div>

              <div className="modalities-grid-admin">
                {/* 1. Cóctel de bienvenida */}
                <div
                  className={`modality-card-admin ${selectedModality === "bienvenida" ? "selected" : ""}`}
                  onClick={() => handleModalityChange("bienvenida")}
                >
                  <div className="modality-content-admin">
                    <div className="modality-radio-admin">
                      <input
                        type="radio"
                        name="modalidad_seleccionada"
                        checked={selectedModality === "bienvenida"}
                        onChange={() => handleModalityChange("bienvenida")}
                      />
                    </div>
                    <div className="modality-info-admin">
                      <h3>Cóctel de bienvenida</h3>
                      <p>Mínimo 50 piezas</p>
                    </div>
                  </div>
                </div>

                {/* 2. Horas ilimitadas */}
                <div
                  className={`modality-card-admin ${selectedModality === "horas" ? "selected" : ""}`}
                  onClick={() => handleModalityChange("horas")}
                >
                  <div className="modality-content-admin">
                    <div className="modality-radio-admin">
                      <input
                        type="radio"
                        name="modalidad_seleccionada"
                        checked={selectedModality === "horas"}
                        onChange={() => handleModalityChange("horas")}
                      />
                    </div>
                    <div className="modality-info-admin">
                      <h3>Horas ilimitadas</h3>
                      <p>Selecciona las horas de servicio</p>
                    </div>
                    <div className="modality-select-wrapper-admin" onClick={(e) => e.stopPropagation()}>
                      <select
                        className="hours-select-admin"
                        disabled={selectedModality !== "horas"}
                        value={selectedHours || ""}
                        onChange={(e) => setSelectedHours(e.target.value ? parseInt(e.target.value, 10) : null)}
                      >
                        <option value="">Selecciona horas</option>
                        {Array.from({ length: 23 }, (_, i) => i + 2).map((h) => (
                          <option key={h} value={h}>
                            {h} horas
                          </option>
                        ))}
                      </select>
                      <span className="hours-select-arrow-admin">
                        <ChevronDown size={16} />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tarjeta Selecciona el Mobiliario */}
            <div className="form-card" style={{ marginTop: "24px" }}>
              <div className="form-card-header">
                <Briefcase size={20} className="header-icon" />
                <h2>Selecciona el mobiliario</h2>
              </div>

              {loadingMobiliarios ? (
                <div className="state-container">
                  <p>Cargando mobiliarios...</p>
                </div>
              ) : errorMobiliarios ? (
                <div className="state-container error">
                  <p>{errorMobiliarios}</p>
                </div>
              ) : mobiliarios.length === 0 ? (
                <div className="state-container empty">
                  <p>No hay mobiliarios disponibles.</p>
                </div>
              ) : (
                <div className="mobiliarios-carousel-section-admin">
                  <div className="carousel-controls-wrapper-admin">
                    <button
                      type="button"
                      className="carousel-arrow-btn-admin prev-btn"
                      disabled={mobiliarioCarruselIndex === 0}
                      onClick={() => setMobiliarioCarruselIndex((prev) => Math.max(prev - 1, 0))}
                    >
                      <ChevronLeft size={20} />
                    </button>

                    <div className="carousel-track-container-admin">
                      <div
                        className="carousel-track-admin"
                        style={{
                          transform: `translateX(-${mobiliarioCarruselIndex * 246}px)`
                        }}
                      >
                        {mobiliarios.map((m) => {
                          const isSelected = selectedMobiliarioIds.includes(m.id_mobiliario);

                          return (
                            <div
                              key={m.id_mobiliario}
                              className={`mobiliario-card-admin ${isSelected ? "selected" : ""}`}
                              onClick={() => handleMobiliarioToggle(m.id_mobiliario)}
                            >
                              <div className="mobiliario-img-admin">
                                <img
                                  src={
                                    m.imagen
                                      ? `http://localhost:4000${m.imagen}`
                                      : "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=800"
                                  }
                                  alt={m.nombre}
                                />
                              </div>

                              <div className="mobiliario-info-admin">
                                <h4>{m.nombre}</h4>
                                <p className="mobiliario-desc-admin">
                                  Capacidad: {m.capacidad_personas} personas
                                </p>
                                <div className="mobiliario-price-status-admin">
                                  {parseFloat(m.precio_extra || 0) === 0 ? (
                                    <span className="price-included-badge-admin">Incluido</span>
                                  ) : (
                                    <span className="price-value-admin">
                                      ${parseFloat(m.precio_extra).toLocaleString("es-MX")} MXN
                                    </span>
                                  )}
                                </div>

                                <div className="mobiliario-select-control-admin">
                                  <div className={`mobiliario-checkbox-circle-admin ${isSelected ? "selected" : ""}`} />
                                  <span>{isSelected ? "Seleccionado" : "Seleccionar"}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="carousel-arrow-btn-admin next-btn"
                      disabled={mobiliarioCarruselIndex >= mobiliarios.length - 1}
                      onClick={() => setMobiliarioCarruselIndex((prev) => Math.min(prev + 1, mobiliarios.length - 1))}
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>

                  {/* Indicadores de carrusel (dots) */}
                  {mobiliarios.length > 1 && (
                    <div className="carousel-indicators-admin">
                      {mobiliarios.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          className={`indicator-dot-admin ${mobiliarioCarruselIndex === idx ? "active" : ""}`}
                          onClick={() => setMobiliarioCarruselIndex(idx)}
                        />
                      ))}
                    </div>
                  )}

                  {/* Contador de seleccionados */}
                  <div className="selected-furniture-counter-admin">
                    <Briefcase size={16} className="counter-icon-admin" />
                    <span>
                      {selectedMobiliarioIds.length === 0
                        ? "Ningún mobiliario seleccionado"
                        : selectedMobiliarioIds.length === 1
                          ? "1 mobiliario seleccionado"
                          : `${selectedMobiliarioIds.length} mobiliarios seleccionados`}
                    </span>
                  </div>
                </div>
              )}
            </div>

          </div> {/* Fin .crear-evento-main-col */}

          {/* Columna Derecha: Resumen del Evento */}
          <div className="crear-evento-summary-col">
            <div className="summary-card-admin">
              <div className="summary-card-header-admin">
                <h2>Resumen del evento</h2>
              </div>

              <div className="summary-body-admin">
                {/* SUBTOTAL */}
                <div className="summary-field-admin">
                  <label htmlFor="subtotal">SUBTOTAL (MXN)</label>
                  <div className="summary-input-wrapper-admin">
                    <span className="currency-prefix-admin">$</span>
                    <input
                      type="number"
                      id="subtotal"
                      className="summary-input-admin"
                      placeholder="Ej. 12000.00"
                      min="0"
                      step="0.01"
                      value={subtotal}
                      onChange={(e) => handleSubtotalChange(e.target.value)}
                    />
                  </div>
                </div>

                {/* IVA */}
                <div className="summary-field-admin">
                  <label htmlFor="iva">IVA (16%) (MXN)</label>
                  <div className="summary-input-wrapper-admin">
                    <span className="currency-prefix-admin">$</span>
                    <input
                      type="number"
                      id="iva"
                      className="summary-input-admin"
                      placeholder="Ej. 1920.00"
                      min="0"
                      step="0.01"
                      value={iva}
                      onChange={(e) => handleIvaChange(e.target.value)}
                    />
                  </div>
                </div>

                {/* COSTO EXTRA CÓCTEL */}
                <div className="summary-field-admin">
                  <label htmlFor="extra-coctel">COSTO EXTRA CÓCTEL (MXN)</label>
                  <div className="summary-input-wrapper-admin">
                    <span className="currency-prefix-admin">$</span>
                    <input
                      type="number"
                      id="extra-coctel"
                      className="summary-input-admin"
                      placeholder="Ej. 1500.00"
                      min="0"
                      step="0.01"
                      value={extraCocktailCost}
                      onChange={(e) => handleExtraCocktailCostChange(e.target.value)}
                    />
                  </div>
                  <span className="summary-helper-text-admin">
                    Escribe el costo extra por cóctel
                  </span>
                </div>

                {/* COSTO EXTRA MOBILIARIO */}
                <div className="summary-field-admin">
                  <label htmlFor="extra-mobiliario">COSTO EXTRA MOBILIARIO (MXN)</label>
                  <div className="summary-input-wrapper-admin">
                    <span className="currency-prefix-admin">$</span>
                    <input
                      type="number"
                      id="extra-mobiliario"
                      className="summary-input-admin"
                      placeholder="Ej. 2500.00"
                      min="0"
                      step="0.01"
                      value={extraFurnitureCost}
                      onChange={(e) => handleExtraFurnitureCostChange(e.target.value)}
                    />
                  </div>
                  <span className="summary-helper-text-admin">
                    Escribe el costo extra por mobiliario
                  </span>
                </div>

                {/* TOTAL */}
                <div className="summary-field-admin total-field-admin">
                  <label htmlFor="total-cotizacion">TOTAL (MXN)</label>
                  <div className="summary-input-wrapper-admin total-wrapper-admin">
                    <span className="currency-prefix-admin">$</span>
                    <input
                      type="number"
                      id="total-cotizacion"
                      className="summary-input-admin total-input-admin"
                      placeholder="Ej. 12000.00"
                      min="0"
                      step="0.01"
                      value={total}
                      onChange={(e) => handleTotalChange(e.target.value)}
                    />
                  </div>
                </div>

                <div className="summary-divider-admin"></div>

                {/* USUARIO */}
                <div className="summary-field-admin">
                  <label htmlFor="resumen-usuario">USUARIO</label>
                  <div className="summary-input-wrapper-admin">
                    <input
                      type="text"
                      id="resumen-usuario"
                      className="summary-input-admin no-prefix-input-admin"
                      placeholder="Ej. admin@barfest.com"
                      value={usuario}
                      onChange={(e) => setUsuario(e.target.value)}
                    />
                  </div>
                </div>

                {/* CONTRASEÑA */}
                <div className="summary-field-admin">
                  <label htmlFor="resumen-password">CONTRASEÑA</label>
                  <div className="summary-input-wrapper-admin">
                    <input
                      type="password"
                      id="resumen-password"
                      className="summary-input-admin no-prefix-input-admin"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                {/* Botón de envío */}
                <button
                  className="btn-create-event-admin"
                  disabled={!isFormValid}
                  onClick={handleCreateEvent}
                >
                  {isEditMode ? "Guardar Cambios" : "Crear evento"}
                </button>

                {/* Botón Cancelar */}
                <button
                  type="button"
                  className="btn-cancel-summary-admin"
                  onClick={() => navigate("/admin/eventos")}
                >
                  Cancelar
                </button>

                {/* Nota importante */}
                <div className="summary-note-admin">
                  <span className="note-icon-admin">⚠</span>
                  <div className="note-text-admin">
                    <h4>Nota importante</h4>
                    <p>
                      {isEditMode
                        ? "Verifica que todos los datos sean correctos antes de guardar los cambios."
                        : "Verifica que todos los datos sean correctos antes de crear evento."}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div> {/* Fin .crear-evento-layout */}
      </div>
    </div>
  );
}
