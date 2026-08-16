import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Sidebar from "../../../../features/Sidebar/Sidebar";
import api from "../../../../api/axios";
import { API_URL } from "../../../../api/config";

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
  MapPin,
} from "lucide-react";

import "./CrearEvento.css";

export default function CrearEvento() {
  const navigate = useNavigate();
  const { id } = useParams();

  const isEditMode = Boolean(id);

  const [activarMenu, setActivarMenu] = useState("Eventos");

  /* =========================================================
     DATOS DEL CLIENTE
  ========================================================= */

  const [nombreCliente, setNombreCliente] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [solicitud, setSolicitud] = useState(null);

  /* =========================================================
     DATOS DEL EVENTO
  ========================================================= */

  const [fechaEvento, setFechaEvento] = useState("");
  const [tipoEvento, setTipoEvento] = useState("");
  const [numeroInvitados, setNumeroInvitados] = useState("");
  const [ciudadEvento, setCiudadEvento] = useState("");

  /* =========================================================
     CÓCTELES
  ========================================================= */

  const [cocktailQuantity, setCocktailQuantity] = useState("");

  const [cocteles, setCocteles] = useState([]);
  const [loadingCocteles, setLoadingCocteles] = useState(true);
  const [errorCocteles, setErrorCocteles] = useState(null);

  const [filterPackageId, setFilterPackageId] = useState("todos");
  const [carruselIndex, setCarruselIndex] = useState(0);
  const [selectedCocktailIds, setSelectedCocktailIds] = useState([]);

  /* =========================================================
     PAQUETES
  ========================================================= */

  const [paquetes, setPaquetes] = useState([]);
  const [loadingPaquetes, setLoadingPaquetes] = useState(true);
  const [errorPaquetes, setErrorPaquetes] = useState(null);

  const [selectedPackageId, setSelectedPackageId] = useState(null);

  /* =========================================================
     MODALIDADES
  ========================================================= */

  const [selectedModality, setSelectedModality] = useState(null);
  const [selectedHours, setSelectedHours] = useState(null);
  const [modalidades, setModalidades] = useState([]);

  /* =========================================================
     MOBILIARIO
  ========================================================= */

  const [mobiliarios, setMobiliarios] = useState([]);
  const [loadingMobiliarios, setLoadingMobiliarios] = useState(true);
  const [errorMobiliarios, setErrorMobiliarios] = useState(null);

  const [selectedMobiliarioIds, setSelectedMobiliarioIds] = useState([]);
  const [mobiliarioCarruselIndex, setMobiliarioCarruselIndex] =
    useState(0);

  /* =========================================================
     COTIZACIÓN
  ========================================================= */

  const [subtotal, setSubtotal] = useState("");
  const [iva, setIva] = useState("");
  const [extraCocktailCost, setExtraCocktailCost] = useState("");
  const [extraFurnitureCost, setExtraFurnitureCost] = useState("");
  const [total, setTotal] = useState("");

  /* =========================================================
     COPEO Y ENLACES DE PAGO
  ========================================================= */
  const [copeoCuba, setCopeoCuba] = useState("no agregado");
  const [linkAnticipo, setLinkAnticipo] = useState("");
  const [linkLiquidacion, setLinkLiquidacion] = useState("");

  /* =========================================================
     CREDENCIALES
  ========================================================= */

  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");

  /* =========================================================
     SOLICITUD DE CAMBIO
  ========================================================= */

  const searchParams = useMemo(
    () => new URLSearchParams(window.location.search),
    []
  );

  const idSolicitudCambio =
    searchParams.get("id_solicitud_cambio");

  const idSolicitud =
    searchParams.get("id_solicitud");

  const esSolicitudCambio =
    Boolean(idSolicitudCambio);

  /* =========================================================
     FUNCIONES DE VALIDACIÓN NUMÉRICA
  ========================================================= */

  const handleSubtotalChange = (value) => {
    if (value === "" || Number(value) >= 0) {
      setSubtotal(value);
    }
  };

  const handleIvaChange = (value) => {
    if (value === "" || Number(value) >= 0) {
      setIva(value);
    }
  };

  const handleExtraCocktailCostChange = (value) => {
    if (value === "" || Number(value) >= 0) {
      setExtraCocktailCost(value);
    }
  };

  const handleExtraFurnitureCostChange = (value) => {
    if (value === "" || Number(value) >= 0) {
      setExtraFurnitureCost(value);
    }
  };

  const handleTotalChange = (value) => {
    if (value === "" || Number(value) >= 0) {
      setTotal(value);
    }
  };

  /* =========================================================
     INVITADOS
  ========================================================= */

  const handleInvitadosChange = (e) => {
    const value = e.target.value;

    if (
      value === "" ||
      (/^\d+$/.test(value) && Number(value) > 0)
    ) {
      setNumeroInvitados(value);
    }
  };

  /* =========================================================
     CANTIDAD DE CÓCTELES
  ========================================================= */

  const handleCocktailQuantityChange = (e) => {
    const value = e.target.value;

    if (
      value === "" ||
      (/^\d+$/.test(value) && Number(value) >= 0)
    ) {
      setCocktailQuantity(value);
    }
  };

  /* =========================================================
     NORMALIZAR NOMBRE DE PAQUETE
  ========================================================= */

  const normalizePackageName = (value) => {
    return String(value || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/^basica$/, "basico");
  };

  /* =========================================================
     OBTENER MOBILIARIOS
  ========================================================= */

  useEffect(() => {
    const fetchMobiliarios = async () => {
      try {
        setLoadingMobiliarios(true);
        setErrorMobiliarios(null);

        const response = await api.get("/api/mobiliario");

        const list = Array.isArray(response.data)
          ? response.data
          : [];

        const activos = list.filter(
          (m) =>
            String(m.disponibilidad || "")
              .trim()
              .toLowerCase() !== "no disponible"
        );

        setMobiliarios(activos);
      } catch (error) {
        console.error(
          "Error al obtener mobiliario:",
          error
        );

        setErrorMobiliarios(
          "No se pudieron cargar los mobiliarios."
        );
      } finally {
        setLoadingMobiliarios(false);
      }
    };

    fetchMobiliarios();
  }, []);

  useEffect(() => {
    if (isEditMode || !idSolicitud) {
      return;
    }

    const fetchSolicitud = async () => {
      try {
        const response = await api.get(
          `/solicitudes/${idSolicitud}`
        );

        const data = response.data || {};
        const solicitud = data.solicitud || data;
        setSolicitud(solicitud);

        // CLIENTE
        setNombreCliente(
          `${solicitud.nombre || ""} ${solicitud.apellidos || ""}`.trim()
        );

        setTelefono(solicitud.telefono || "");
        setCorreo(solicitud.correo || "");

        // EVENTO
        setFechaEvento(
          solicitud.fecha_evento
            ? String(solicitud.fecha_evento).slice(0, 10)
            : ""
        );

        setTipoEvento(solicitud.tipo_evento || "");

        setNumeroInvitados(
          solicitud.cantidad_personas != null
            ? String(solicitud.cantidad_personas)
            : ""
        );

        setCiudadEvento(
          solicitud.nombre_ciudad || solicitud.ubicacion || ""
        );

        setUsuario(solicitud.usuario || solicitud.correo || "");

        // PAQUETE
        if (solicitud.id_paquete != null) {
          setSelectedPackageId(
            Number(solicitud.id_paquete)
          );
        }
        // MODALIDAD
        if (solicitud.id_modalidad != null) {
          const idModalidad = Number(
            solicitud.id_modalidad
          );

          if (idModalidad === 2) {
            setSelectedModality("horas");

            setSelectedHours(
              Number(solicitud.horas || 6)
            );
          } else if (idModalidad === 3) {
            setSelectedModality("horas");

            setSelectedHours(
              Number(solicitud.horas || 4)
            );
          } else if (idModalidad === 4) {
            setSelectedModality("bienvenida");

            setSelectedHours(null);
          } else {
            setSelectedModality("personalizar");

            setSelectedHours(null);
          }
        }

        // MOBILIARIO
        if (solicitud.id_mobiliario != null) {
          setSelectedMobiliarioIds([
            Number(solicitud.id_mobiliario)
          ]);
        }

        if (solicitud.horas != null) {
          const horas = Number(solicitud.horas);

          if (horas > 0) {
            setSelectedModality("horas");
            setSelectedHours(horas);
          }
        }

        // CANTIDAD DE CÓCTELES
        if (solicitud.cantidad_cocteles != null) {
          setCocktailQuantity(
            String(solicitud.cantidad_cocteles)
          );
        }


        // COTIZACIÓN
        if (solicitud.cotizacion_subtotal != null) {
          setSubtotal(String(solicitud.cotizacion_subtotal));
        }

        if (solicitud.cotizacion_iva != null) {
          setIva(String(solicitud.cotizacion_iva));
        }

        if (solicitud.cotizacion_costo_extra_coctel != null) {
          setExtraCocktailCost(
            String(solicitud.cotizacion_costo_extra_coctel)
          );
        }

        if (solicitud.cotizacion_costo_extra_mobiliario != null) {
          setExtraFurnitureCost(
            String(solicitud.cotizacion_costo_extra_mobiliario)
          );
        }

        if (solicitud.cotizacion_total != null) {
          setTotal(String(solicitud.cotizacion_total));
        } else if (solicitud.total_estimado != null) {
          setTotal(String(solicitud.total_estimado));
        }

      } catch (error) {
        console.error(
          "Error al cargar la solicitud:",
          error
        );

        alert(
          error.response?.data?.mensaje ||
          "No se pudo cargar la información de la solicitud."
        );
      }
    };

    fetchSolicitud();
  }, [idSolicitud, isEditMode]);

  /* =========================================================
     OBTENER MODALIDADES
  ========================================================= */

  useEffect(() => {
    const fetchModalidades = async () => {
      try {
        const response = await api.get(
          "/api/landing/modalities"
        );

        const list = Array.isArray(response.data)
          ? response.data
          : [];

        setModalidades(list);
      } catch (error) {
        console.error(
          "Error al obtener modalidades:",
          error
        );

        setModalidades([]);
      }
    };

    fetchModalidades();
  }, []);

  /* =========================================================
     CAMBIO DE MODALIDAD
  ========================================================= */

  const handleModalityChange = (modality) => {
    setSelectedModality(modality);

    if (modality !== "horas") {
      setSelectedHours(null);
    }
  };

  /* =========================================================
     OBTENER PAQUETES
  ========================================================= */

  useEffect(() => {
    const fetchPaquetes = async () => {
      try {
        setLoadingPaquetes(true);
        setErrorPaquetes(null);

        const response = await api.get(
          "/api/eventos-new/paquetes"
        );

        const list = Array.isArray(response.data)
          ? response.data
          : [];

        const activos = list.filter(
          (p) =>
            String(p.estado || "")
              .trim()
              .toLowerCase() === "activo"
        );

        setPaquetes(activos);

        /*
         * Cuando es CREAR:
         * seleccionar automáticamente Básico.
         *
         * Cuando es EDITAR:
         * NO tocar el paquete porque se cargará
         * posteriormente desde el detalle del evento.
         */

        if (!isEditMode && activos.length > 0) {
          const basico = activos.find(
            (p) =>
              normalizePackageName(
                p.nombre_paquete
              ) === "basico"
          );

          setSelectedPackageId(
            basico
              ? Number(basico.id_paquete)
              : Number(activos[0].id_paquete)
          );
        }
      } catch (error) {
        console.error(
          "Error al obtener paquetes:",
          error
        );

        setErrorPaquetes(
          "No se pudieron cargar los paquetes."
        );
      } finally {
        setLoadingPaquetes(false);
      }
    };

    fetchPaquetes();
  }, [isEditMode]);

  /* =========================================================
     OBTENER CÓCTELES
  ========================================================= */

  useEffect(() => {
    const fetchCocteles = async () => {
      try {
        setLoadingCocteles(true);
        setErrorCocteles(null);

        const response = await api.get(
          "/api/eventos-new/cocteles"
        );

        const list = Array.isArray(response.data)
          ? response.data
          : [];

        setCocteles(list);
      } catch (error) {
        console.error(
          "Error al obtener cócteles:",
          error
        );

        setErrorCocteles(
          "No se pudieron cargar los cócteles."
        );
      } finally {
        setLoadingCocteles(false);
      }
    };

    fetchCocteles();
  }, []);

  /* =========================================================
     CAMBIO DE PAQUETE
  ========================================================= */

  useEffect(() => {
    if (selectedPackageId !== null) {
      setFilterPackageId(String(selectedPackageId));
      setCarruselIndex(0);
    }
  }, [selectedPackageId]);

  /* =========================================================
     CÓCTELES FILTRADOS
  ========================================================= */

  const coctelesFiltrados = useMemo(() => {
    return cocteles.filter((cocktail) => {
      if (filterPackageId === "todos") {
        return true;
      }

      if (!Array.isArray(cocktail.paquetes_ids)) {
        return false;
      }

      return cocktail.paquetes_ids.some(
        (packageId) =>
          Number(packageId) === Number(filterPackageId)
      );
    });
  }, [cocteles, filterPackageId]);

  /* =========================================================
     CORREGIR ÍNDICE DEL CARRUSEL
  ========================================================= */

  useEffect(() => {
    if (coctelesFiltrados.length === 0) {
      setCarruselIndex(0);
      return;
    }

    if (
      carruselIndex >=
      coctelesFiltrados.length
    ) {
      setCarruselIndex(
        coctelesFiltrados.length - 1
      );
    }
  }, [
    coctelesFiltrados.length,
    carruselIndex,
  ]);

  /* =========================================================
     TOGGLE CÓCTEL
  ========================================================= */

  const toggleCocktailSelection = (idCoctel) => {
    const numericId = Number(idCoctel);

    setSelectedCocktailIds((prev) => {
      const normalized = prev.map(Number);

      if (normalized.includes(numericId)) {
        return normalized.filter(
          (id) => id !== numericId
        );
      }

      return [...normalized, numericId];
    });
  };

  /* =========================================================
     TOGGLE MOBILIARIO
  ========================================================= */

  const handleMobiliarioToggle = (idMobiliario) => {
    const numericId = Number(idMobiliario);

    setSelectedMobiliarioIds((prev) => {
      const normalized = prev.map(Number);

      if (normalized.includes(numericId)) {
        return normalized.filter(
          (id) => id !== numericId
        );
      }

      return [...normalized, numericId];
    });
  };

  /* =========================================================
     OBTENER DETALLE EN EDICIÓN
  ========================================================= */

  useEffect(() => {
    if (!isEditMode || !id) {
      return;
    }

    const fetchEventDetail = async () => {
      try {
        const response = await api.get(
          `/api/eventos-new/detalle/${id}`
        );

        const data = response.data || {};

        /* -----------------------------------------
           CLIENTE
        ----------------------------------------- */

        const cliente = data.cliente || {};

        setNombreCliente(
          `${cliente.nombre || ""} ${cliente.apellidos || ""
            }`.trim()
        );

        setTelefono(cliente.telefono || "");
        setCorreo(cliente.correo || "");
        setUsuario(cliente.usuario || "");

        /*
         * IMPORTANTE:
         * Nunca cargamos la contraseña existente.
         * Por seguridad se deja vacía.
         *
         * Si el administrador escribe una nueva,
         * entonces se enviará.
         */

        setPassword("");

        /* -----------------------------------------
           EVENTO
        ----------------------------------------- */

        const evento = data.evento || {};

        if (evento.fecha_evento) {
          setFechaEvento(
            String(evento.fecha_evento).slice(0, 10)
          );
        } else {
          setFechaEvento("");
        }

        setTipoEvento(
          evento.tipo_evento || ""
        );

        setNumeroInvitados(
          evento.numero_personas !== null &&
            evento.numero_personas !== undefined
            ? String(evento.numero_personas)
            : ""
        );

        setCiudadEvento(
          evento.ubicacion || ""
        );

        if (
          evento.id_paquete !== null &&
          evento.id_paquete !== undefined
        ) {
          setSelectedPackageId(
            Number(evento.id_paquete)
          );
        }

        /* -----------------------------------------
           MODALIDAD
        ----------------------------------------- */

        const cotizacion = data.cotizacion || {};

        const idModalidad =
          cotizacion.id_modalidad !== null &&
            cotizacion.id_modalidad !== undefined
            ? Number(cotizacion.id_modalidad)
            : null;

        if (idModalidad === 4) {
          setSelectedModality("bienvenida");
          setSelectedHours(null);
        } else if (idModalidad === 2) {
          setSelectedModality("horas");
          setSelectedHours(6);
        } else if (idModalidad === 3) {
          setSelectedModality("horas");
          setSelectedHours(4);
        } else if (idModalidad === 1) {
          /*
           * Modalidad personalizada.
           *
           * Aunque actualmente el formulario no
           * muestra una tarjeta independiente,
           * la conservamos para eventos existentes.
           */
          setSelectedModality("personalizar");
          setSelectedHours(null);
        } else {
          /*
           * Si el backend no devuelve modalidad,
           * dejamos personalizar para que el evento
           * pueda seguir editándose.
           */
          setSelectedModality("personalizar");
          setSelectedHours(null);
        }

        /* -----------------------------------------
           MOBILIARIO
        ----------------------------------------- */

        const mobiliarioIds =
          Array.isArray(data.selectedMobiliarioIds)
            ? data.selectedMobiliarioIds
              .map(Number)
              .filter(Number.isFinite)
            : [];

        setSelectedMobiliarioIds(
          mobiliarioIds
        );

        /* -----------------------------------------
           CÓCTELES
        ----------------------------------------- */

        const cocktailIds =
          Array.isArray(data.selectedCocktailIds)
            ? data.selectedCocktailIds
              .map(Number)
              .filter(Number.isFinite)
            : [];

        setSelectedCocktailIds(
          cocktailIds
        );

        /* -----------------------------------------
           CANTIDAD DE CÓCTELES
        ----------------------------------------- */

        if (
          data.cantidad_cocteles !== null &&
          data.cantidad_cocteles !== undefined
        ) {
          setCocktailQuantity(
            String(data.cantidad_cocteles)
          );
        } else if (
          evento.cantidad_cocteles !== null &&
          evento.cantidad_cocteles !== undefined
        ) {
          setCocktailQuantity(
            String(evento.cantidad_cocteles)
          );
        } else {
          setCocktailQuantity("");
        }

        /* -----------------------------------------
           COPEO Y ENLACES DE PAGO
        ----------------------------------------- */
        setCopeoCuba(evento.copeo_cuba || "no agregado");
        setLinkAnticipo(evento.link_anticipo || "");
        setLinkLiquidacion(evento.link_liquidacion || "");

        /* -----------------------------------------
           COTIZACIÓN
        ----------------------------------------- */

        setSubtotal(
          cotizacion.subtotal !== null &&
            cotizacion.subtotal !== undefined
            ? String(cotizacion.subtotal)
            : ""
        );

        setIva(
          cotizacion.iva !== null &&
            cotizacion.iva !== undefined
            ? String(cotizacion.iva)
            : ""
        );

        setExtraCocktailCost(
          cotizacion.costo_extra_coctel !== null &&
            cotizacion.costo_extra_coctel !== undefined
            ? String(
              cotizacion.costo_extra_coctel
            )
            : ""
        );

        setExtraFurnitureCost(
          cotizacion.costo_extra_mobiliario !== null &&
            cotizacion.costo_extra_mobiliario !== undefined
            ? String(
              cotizacion.costo_extra_mobiliario
            )
            : ""
        );

        setTotal(
          cotizacion.total !== null &&
            cotizacion.total !== undefined
            ? String(cotizacion.total)
            : ""
        );
      } catch (error) {
        console.error(
          "Error al cargar detalles del evento:",
          error
        );

        alert(
          error.response?.data?.mensaje ||
          "Ocurrió un error al cargar los datos del evento."
        );
      }
    };

    fetchEventDetail();
  }, [id, isEditMode]);

  /* =========================================================
     MODALIDAD -> ID DE BASE DE DATOS
  ========================================================= */

  const obtenerIdModalidad = () => {
    /*
     * PERSONALIZAR
     */
    if (
      selectedModality === "personalizar"
    ) {
      const encontrada =
        modalidades.find(
          (m) =>
            Number(m.id) === 1 ||
            Number(m.id_modalidad) === 1 ||
            String(
              m.title ||
              m.nombre ||
              m.nombre_modalidad ||
              ""
            )
              .toLowerCase()
              .includes("personalizar")
        );

      return encontrada
        ? Number(
          encontrada.id ??
          encontrada.id_modalidad
        )
        : 1;
    }

    /*
     * CÓCTEL DE BIENVENIDA
     */
    if (
      selectedModality === "bienvenida"
    ) {
      const encontrada =
        modalidades.find(
          (m) =>
            Number(m.id) === 4 ||
            Number(m.id_modalidad) === 4 ||
            String(
              m.title ||
              m.nombre ||
              m.nombre_modalidad ||
              ""
            )
              .toLowerCase()
              .includes("bienvenida")
        );

      return encontrada
        ? Number(
          encontrada.id ??
          encontrada.id_modalidad
        )
        : 4;
    }

    /*
     * HORAS
     */

    if (selectedModality === "horas") {
      const horas = Number(
        selectedHours
      );

      /*
       * 6 HORAS
       */
      if (horas === 6) {
        const encontrada =
          modalidades.find(
            (m) =>
              Number(m.id) === 2 ||
              Number(m.id_modalidad) === 2 ||
              String(
                m.title ||
                m.nombre ||
                m.nombre_modalidad ||
                ""
              ).includes("6")
          );

        return encontrada
          ? Number(
            encontrada.id ??
            encontrada.id_modalidad
          )
          : 2;
      }

      /*
       * 4 HORAS
       */
      if (horas === 4) {
        const encontrada =
          modalidades.find(
            (m) =>
              Number(m.id) === 3 ||
              Number(m.id_modalidad) === 3 ||
              String(
                m.title ||
                m.nombre ||
                m.nombre_modalidad ||
                ""
              ).includes("4")
          );

        return encontrada
          ? Number(
            encontrada.id ??
            encontrada.id_modalidad
          )
          : 3;
      }
    }

    /*
     * RESPALDO
     */
    return 1;
  };

  /* =========================================================
     VALIDACIÓN DEL FORMULARIO
  ========================================================= */

  const isFormValid =
    nombreCliente.trim() !== "" &&
    telefono.trim() !== "" &&
    correo.trim() !== "" &&
    fechaEvento.trim() !== "" &&
    tipoEvento.trim() !== "" &&
    numeroInvitados.trim() !== "" &&
    Number(numeroInvitados) > 0 &&
    ciudadEvento.trim() !== "" &&
    selectedPackageId !== null &&
    selectedModality !== null &&
    (
      selectedModality !== "horas" ||
      (
        selectedHours !== null &&
        Number(selectedHours) > 0
      )
    ) &&
    total !== "" &&
    Number(total) >= 0 &&
    usuario.trim() !== "" &&
    /*
     * En crear sí es obligatoria.
     * En editar puede quedarse vacía.
     */
    (
      isEditMode ||
      password.trim() !== ""
    );

  /* =========================================================
     CREAR / ACTUALIZAR EVENTO
  ========================================================= */

  const handleCreateEvent = async () => {
    if (!isFormValid) {
      alert(
        "Completa todos los campos obligatorios antes de continuar."
      );
      return;
    }

    const isValidUrl = (urlStr) => {
      if (!urlStr || urlStr.trim() === "") return true;
      try {
        new URL(urlStr);
        return true;
      } catch {
        return false;
      }
    };

    if (linkAnticipo.trim() !== "" && !isValidUrl(linkAnticipo.trim())) {
      alert("Por favor, ingresa una URL válida para el anticipo.");
      return;
    }
    if (linkLiquidacion.trim() !== "" && !isValidUrl(linkLiquidacion.trim())) {
      alert("Por favor, ingresa una URL válida para la liquidación.");
      return;
    }

    try {
      /* -----------------------------------------
         NOMBRE Y APELLIDOS
      ----------------------------------------- */

      const nameParts =
        nombreCliente
          .trim()
          .split(/\s+/);

      const nombre =
        nameParts.shift() || "";

      const apellidos =
        nameParts.join(" ");

      /* -----------------------------------------
         MODALIDAD
      ----------------------------------------- */

      const id_modalidad =
        obtenerIdModalidad();

      /* -----------------------------------------
         PAYLOAD DEL CLIENTE
      ----------------------------------------- */

      const clientePayload = {
        nombre,
        apellidos,
        correo: correo.trim(),
        telefono: telefono.trim(),
        usuario: usuario.trim(),
      };

      /*
       * IMPORTANTE:
       *
       * En edición solamente enviamos contraseña
       * si realmente se escribió una nueva.
       *
       * Esto evita reemplazar la contraseña existente
       * por una cadena vacía.
       */

      if (
        !isEditMode ||
        password.trim() !== ""
      ) {
        clientePayload.password =
          password.trim();
      }

      /* -----------------------------------------
         PAYLOAD DEL EVENTO
      ----------------------------------------- */

      const eventoPayload = {
        id_paquete:
          Number(selectedPackageId),

        fecha_evento:
          fechaEvento,

        tipo_evento:
          tipoEvento.trim(),

        numero_personas:
          Number(numeroInvitados),

        horas_servicio:
          selectedModality === "bienvenida"
            ? 0
            : Number(selectedHours || 0),

        ubicacion:
          ciudadEvento.trim(),

        cantidad_cocteles:
          cocktailQuantity === ""
            ? 0
            : Number(cocktailQuantity),

        copeo_cuba:
          copeoCuba === "agregado"
            ? 1
            : 0,
        link_anticipo: linkAnticipo.trim() === "" ? null : linkAnticipo.trim(),
        link_liquidacion: linkLiquidacion.trim() === "" ? null : linkLiquidacion.trim(),
      };

      /* -----------------------------------------
         PAYLOAD COMPLETO
      ----------------------------------------- */

      const payload = {
        id_solicitud: solicitud?.id_solicitud,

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

          total:
            Number(total),

          id_modalidad:
            Number(id_modalidad),
        },

        /*
         * Se manda también a nivel general por
         * compatibilidad con controladores que
         * lo reciban directamente.
         */
        cantidad_cocteles:
          cocktailQuantity === ""
            ? 0
            : Number(cocktailQuantity),
      };

      console.log(
        "================================="
      );
      console.log(
        isEditMode
          ? "ACTUALIZANDO EVENTO"
          : "CREANDO EVENTO"
      );
      console.log(
        "Payload enviado:",
        payload
      );
      console.log(
        "================================="
      );

      /* =====================================================
         EDITAR
      ===================================================== */

      if (isEditMode) {
        const response =
          await api.put(
            `/api/eventos-new/actualizar/${id}`,
            payload
          );

        /*
         * Si esta edición viene de una solicitud
         * de cambio, la aprobamos automáticamente.
         */

        if (idSolicitudCambio) {
          try {
            await api.put(
              `/solicitudes-cambio/${idSolicitudCambio}/estado`,
              {
                estado: "aprobada",
              }
            );

            console.log(
              `Solicitud de cambio ${idSolicitudCambio} aprobada correctamente.`
            );
          } catch (solicitudError) {
            console.error(
              "Error al actualizar solicitud de cambio:",
              solicitudError
            );

            /*
             * No bloqueamos la actualización del evento
             * si falla solamente la solicitud.
             */
          }
        }

        alert(
          response.data?.mensaje ||
          "Evento actualizado exitosamente."
        );
      }

      /* =====================================================
         CREAR
      ===================================================== */

      else {
        console.log("🚀 ENVIANDO CREACIÓN DE EVENTO");
        console.log("Payload:", payload);

        const response = await api.post(
          "/api/eventos-new/crear",
          payload
        );

        console.log("✅ RESPUESTA CREAR EVENTO:", response.data);

        /*
         * =====================================================
         * MARCAR LA SOLICITUD COMO APROBADA
         * =====================================================
         *
         * Esto se hace SOLO después de que el evento
         * fue creado correctamente.
         *
         * Así la solicitud deja de aparecer en
         * "Solicitudes" y pasa a "Cotizaciones".
         */
        if (idSolicitud) {
          try {
            console.log(
              "🔄 Actualizando solicitud:",
              idSolicitud
            );

            const solicitudResponse = await api.put(
              `/solicitudes/${idSolicitud}/estado`,
              {
                estado: "Aprobada",
              }
            );

            console.log(
              "✅ Solicitud actualizada:",
              solicitudResponse.data
            );
          } catch (solicitudError) {
            console.error(
              "❌ El evento se creó, pero no se pudo actualizar la solicitud:",
              solicitudError
            );

            console.error(
              "Respuesta:",
              solicitudError.response?.data
            );

            /*
             * IMPORTANTE:
             * No lanzamos error aquí porque el evento
             * YA fue creado correctamente.
             */
          }
        }

        alert(
          response.data?.mensaje ||
          "Evento creado exitosamente."
        );

        console.log("➡️ NAVEGANDO A EVENTOS");

        navigate("/admin/eventos");

        return;
      }

      /* -----------------------------------------
         REGRESAR A EVENTOS
      ----------------------------------------- */

      navigate("/admin/eventos");
    } catch (error) {
      console.error(
        "Error al procesar el evento:",
        error
      );

      console.error(
        "Respuesta del servidor:",
        error.response?.data
      );

      const errorMsg =
        error.response?.data?.mensaje ||
        error.response?.data?.message ||
        "Hubo un error al intentar procesar el evento.";

      alert(errorMsg);
    }
  };

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="admin-container">

      <Sidebar
        activeMenu={activarMenu}
        setActiveMenu={setActivarMenu}
      />

      <div className="dashboard-content">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <header className="crear-evento-header">

          <button
            className="back-btn"
            onClick={() =>
              navigate("/admin/eventos")
            }
          >
            <ChevronLeft size={18} />

            <span>
              Volver a Eventos
            </span>
          </button>

          <div className="title-section">

            <h1>
              {isEditMode
                ? esSolicitudCambio
                  ? "Editar Evento (Solicitud de Cambio)"
                  : "Editar Evento"
                : "Crear Evento"}
            </h1>

            <p className="subtitle">
              {isEditMode
                ? esSolicitudCambio
                  ? `Atendiendo y modificando detalles del evento #${id}`
                  : `Modificando detalles del evento #${id}`
                : "Registra un nuevo evento para un cliente"}
            </p>

          </div>
        </header>

        {/* =====================================================
            LAYOUT
        ===================================================== */}

        <div className="crear-evento-layout">

          {/* ===================================================
              COLUMNA PRINCIPAL
          =================================================== */}

          <div className="crear-evento-main-col">

            {/* =================================================
                INFORMACIÓN DEL CLIENTE
            ================================================= */}

            <div className="form-card">

              <div className="form-card-header">

                <User
                  size={20}
                  className="header-icon"
                />

                <h2>
                  Información del Cliente
                </h2>

              </div>

              <div className="form-grid">

                {/* NOMBRE */}

                <div className="input-field">

                  <label htmlFor="nombre">
                    NOMBRE DEL CLIENTE
                  </label>

                  <div className="input-wrapper">

                    <User
                      size={18}
                      className="input-icon"
                    />

                    <input
                      type="text"
                      id="nombre"
                      className="crear-evento-input"
                      placeholder="Ej. Juan Pérez García"
                      value={nombreCliente}
                      onChange={(e) =>
                        setNombreCliente(
                          e.target.value
                        )
                      }
                    />

                  </div>

                </div>

                {/* TELÉFONO */}

                <div className="input-field">

                  <label htmlFor="telefono">
                    NÚMERO TELEFÓNICO
                  </label>

                  <div className="input-wrapper">

                    <Phone
                      size={18}
                      className="input-icon"
                    />

                    <input
                      type="tel"
                      id="telefono"
                      className="crear-evento-input"
                      placeholder="Ej. 55 1234 5678"
                      value={telefono}
                      onChange={(e) =>
                        setTelefono(
                          e.target.value
                        )
                      }
                    />

                  </div>

                </div>

                {/* CORREO */}

                <div className="input-field">

                  <label htmlFor="correo">
                    CORREO ELECTRÓNICO
                  </label>

                  <div className="input-wrapper">

                    <Mail
                      size={18}
                      className="input-icon"
                    />

                    <input
                      type="email"
                      id="correo"
                      className="crear-evento-input"
                      placeholder="Ej. correo@ejemplo.com"
                      value={correo}
                      onChange={(e) =>
                        setCorreo(
                          e.target.value
                        )
                      }
                    />

                  </div>

                </div>

                {/* FECHA */}

                <div className="input-field">

                  <label htmlFor="fecha">
                    FECHA DEL EVENTO
                  </label>

                  <div className="input-wrapper">

                    <Calendar
                      size={18}
                      className="input-icon"
                    />

                    <input
                      type="date"
                      id="fecha"
                      className="crear-evento-input"
                      value={fechaEvento}
                      onChange={(e) =>
                        setFechaEvento(
                          e.target.value
                        )
                      }
                    />

                  </div>

                </div>

                {/* TIPO */}

                <div className="input-field">

                  <label htmlFor="tipo">
                    TIPO DE EVENTO
                  </label>

                  <div className="input-wrapper">

                    <Briefcase
                      size={18}
                      className="input-icon"
                    />

                    <input
                      type="text"
                      id="tipo"
                      className="crear-evento-input"
                      placeholder="Ej. Boda, Cumpleaños, Corporativo"
                      value={tipoEvento}
                      onChange={(e) =>
                        setTipoEvento(
                          e.target.value
                        )
                      }
                    />

                  </div>

                </div>

                {/* INVITADOS */}

                <div className="input-field">

                  <label htmlFor="invitados">
                    NÚMERO DE INVITADOS
                  </label>

                  <div className="input-wrapper">

                    <Users
                      size={18}
                      className="input-icon"
                    />

                    <input
                      type="number"
                      id="invitados"
                      className="crear-evento-input"
                      placeholder="Ej. 100"
                      min="1"
                      step="1"
                      value={numeroInvitados}
                      onChange={
                        handleInvitadosChange
                      }
                    />

                  </div>

                </div>

                {/* CIUDAD */}

                <div className="input-field input-field-full-width-admin">

                  <label htmlFor="ciudad">
                    CIUDAD DEL EVENTO
                  </label>

                  <div className="input-wrapper">

                    <MapPin
                      size={18}
                      className="input-icon"
                    />

                    <input
                      type="text"
                      id="ciudad"
                      className="crear-evento-input"
                      placeholder="Ej. Ciudad de México, Guadalajara, Monterrey"
                      value={ciudadEvento}
                      onChange={(e) =>
                        setCiudadEvento(
                          e.target.value
                        )
                      }
                    />

                  </div>

                </div>

              </div>
            </div>

            {/* =================================================
                PAQUETES
            ================================================= */}

            <div
              className="form-card"
              style={{
                marginTop: "24px",
              }}
            >

              <div className="form-card-header">

                <Sparkles
                  size={20}
                  className="header-icon"
                />

                <h2>
                  Selecciona un paquete
                </h2>

              </div>

              {loadingPaquetes ? (

                <div className="state-container">
                  <p>
                    Cargando paquetes...
                  </p>
                </div>

              ) : errorPaquetes ? (

                <div className="state-container error">
                  <p>
                    {errorPaquetes}
                  </p>
                </div>

              ) : paquetes.length === 0 ? (

                <div className="state-container empty">
                  <p>
                    No hay paquetes disponibles.
                  </p>
                </div>

              ) : (

                <div className="packages-grid-admin">

                  {paquetes.map((p) => {

                    const packageId =
                      Number(p.id_paquete);

                    const isSelected =
                      Number(
                        selectedPackageId
                      ) === packageId;

                    return (

                      <div
                        key={packageId}
                        className={`package-card-admin ${isSelected
                          ? "selected"
                          : ""
                          }`}
                        onClick={() =>
                          setSelectedPackageId(
                            packageId
                          )
                        }
                      >

                        <div className="package-image-admin">

                          <img
                            src={
                              p.imagen
                                ? `${API_URL}/${p.imagen}`
                                : "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=800"
                            }
                            alt={
                              p.nombre_paquete
                            }
                          />

                        </div>

                        <div className="package-body-admin">

                          <div className="package-title-row-admin">

                            <h3>
                              {p.nombre_paquete}
                            </h3>

                          </div>

                          <p className="package-desc-admin">
                            {p.descripcion}
                          </p>

                          <div className="package-radio-admin">

                            <input
                              type="radio"
                              name="paquete_seleccionado"
                              checked={
                                isSelected
                              }
                              onChange={() =>
                                setSelectedPackageId(
                                  packageId
                                )
                              }
                            />

                          </div>

                        </div>

                      </div>
                    );
                  })}

                </div>
              )}

            </div>

            {/* =================================================
                CANTIDAD DE CÓCTELES
            ================================================= */}

            <div
              className="form-card"
              style={{
                marginTop: "24px",
              }}
            >

              <div className="form-card-header">

                <Martini
                  size={20}
                  className="header-icon"
                />

                <h2>
                  Cantidad de cócteles
                </h2>

              </div>

              <div
                className="form-card-body-admin"
                style={{
                  padding:
                    "8px 0 0 0",
                }}
              >

                <p
                  className="card-desc-admin"
                  style={{
                    fontSize: "13px",
                    color: "#666666",
                    marginBottom:
                      "16px",
                  }}
                >
                  Escribe la cantidad total de
                  cócteles que deseas incluir
                  en el evento
                </p>

                <div className="input-wrapper">

                  <input
                    type="number"
                    id="cantidad-cocteles"
                    className="crear-evento-input cocktail-qty-input-admin"
                    placeholder="Ej. 150"
                    min="0"
                    step="1"
                    value={
                      cocktailQuantity
                    }
                    onChange={
                      handleCocktailQuantityChange
                    }
                  />

                </div>

              </div>

            </div>

            {/* =================================================
                CÓCTELES
            ================================================= */}

            <div
              className="form-card"
              style={{
                marginTop: "24px",
              }}
            >

              <div
                className="form-card-header"
                style={{
                  display: "flex",
                  justifyContent:
                    "space-between",
                  alignItems: "center",
                }}
              >

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >

                  <Martini
                    size={20}
                    className="header-icon"
                  />

                  <h2>
                    Cócteles del paquete
                  </h2>

                </div>

                <div className="cocktail-filter-container-admin">

                  <span className="filter-label-admin">
                    Filtrar por paquete:
                  </span>

                  <div className="cocktail-filter-select-wrapper-admin">

                    <select
                      className="filter-select-admin"
                      value={
                        filterPackageId
                      }
                      onChange={(e) => {
                        setFilterPackageId(
                          e.target.value
                        );

                        setCarruselIndex(0);
                      }}
                    >

                      <option value="todos">
                        Todos los cócteles
                      </option>

                      {paquetes.map((p) => (

                        <option
                          key={
                            p.id_paquete
                          }
                          value={
                            p.id_paquete
                          }
                        >
                          {
                            p.nombre_paquete
                          }
                        </option>

                      ))}

                    </select>

                    <ChevronDown
                      size={14}
                      className="filter-select-arrow-admin"
                    />

                  </div>

                </div>

              </div>

              <div
                className="form-card-body-admin"
                style={{
                  padding:
                    "16px 0 0 0",
                }}
              >

                {loadingCocteles ? (

                  <div className="state-container">
                    <p>
                      Cargando catálogo de
                      cócteles...
                    </p>
                  </div>

                ) : errorCocteles ? (

                  <div className="state-container error">
                    <p>
                      {errorCocteles}
                    </p>
                  </div>

                ) : coctelesFiltrados.length ===
                  0 ? (

                  <div className="state-container empty">
                    <p>
                      No hay cócteles
                      registrados para
                      este filtro.
                    </p>
                  </div>

                ) : (

                  <div className="cocktails-carousel-section-admin">

                    <div className="carousel-controls-wrapper-admin">

                      <button
                        type="button"
                        className="carousel-arrow-btn-admin prev-btn"
                        disabled={
                          carruselIndex === 0
                        }
                        onClick={() =>
                          setCarruselIndex(
                            (prev) =>
                              Math.max(
                                prev - 1,
                                0
                              )
                          )
                        }
                      >
                        <ChevronLeft
                          size={20}
                        />
                      </button>

                      <div className="carousel-track-container-admin">

                        <div
                          className="carousel-track-admin"
                          style={{
                            transform:
                              `translateX(-${carruselIndex *
                              246
                              }px)`,
                          }}
                        >

                          {coctelesFiltrados.map(
                            (c) => {

                              const cocktailId =
                                Number(
                                  c.id_coctel
                                );

                              const isSelected =
                                selectedCocktailIds.includes(
                                  cocktailId
                                );

                              return (

                                <div
                                  key={
                                    cocktailId
                                  }
                                  className={`cocktail-card-admin ${isSelected
                                    ? "selected"
                                    : ""
                                    }`}
                                  onClick={() =>
                                    toggleCocktailSelection(
                                      cocktailId
                                    )
                                  }
                                >

                                  <div className="cocktail-img-admin">

                                    <img
                                      src={
                                        c.imagen
                                          ? `${API_URL}/${c.imagen}`
                                          : "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=300"
                                      }
                                      alt={
                                        c.nombre_coctel
                                      }
                                    />

                                  </div>

                                  <div className="cocktail-info-admin">

                                    <h4>
                                      {
                                        c.nombre_coctel
                                      }
                                    </h4>

                                    <div className="cocktail-select-control-admin">

                                      <div
                                        className={`cocktail-radio-circle-admin ${isSelected
                                          ? "selected"
                                          : ""
                                          }`}
                                      />

                                      <span>
                                        {isSelected
                                          ? "Seleccionado"
                                          : "Seleccionar"}
                                      </span>

                                    </div>

                                  </div>

                                </div>
                              );
                            }
                          )}

                        </div>

                      </div>

                      <button
                        type="button"
                        className="carousel-arrow-btn-admin next-btn"
                        disabled={
                          carruselIndex >=
                          coctelesFiltrados.length -
                          1
                        }
                        onClick={() =>
                          setCarruselIndex(
                            (prev) =>
                              Math.min(
                                prev + 1,
                                coctelesFiltrados.length -
                                1
                              )
                          )
                        }
                      >
                        <ChevronRight
                          size={20}
                        />
                      </button>

                    </div>

                    {coctelesFiltrados.length >
                      1 && (

                        <div className="carousel-indicators-admin">

                          {coctelesFiltrados.map(
                            (_, index) => (

                              <button
                                key={index}
                                type="button"
                                className={`indicator-dot-admin ${carruselIndex ===
                                  index
                                  ? "active"
                                  : ""
                                  }`}
                                onClick={() =>
                                  setCarruselIndex(
                                    index
                                  )
                                }
                              />

                            )
                          )}

                        </div>

                      )}

                    <div className="selected-cocktails-counter-admin">

                      <Martini
                        size={16}
                        className="counter-icon-admin"
                      />

                      <span>
                        {selectedCocktailIds.length ===
                          0
                          ? "Ningún cóctel seleccionado"
                          : selectedCocktailIds.length ===
                            1
                            ? "1 cóctel seleccionado"
                            : `${selectedCocktailIds.length} cócteles seleccionados`}
                      </span>

                    </div>

                  </div>
                )}

              </div>

            </div>

            {/* =================================================
                MODALIDAD
            ================================================= */}

            <div
              className="form-card"
              style={{
                marginTop: "24px",
              }}
            >

              <div className="form-card-header">

                <Calendar
                  size={20}
                  className="header-icon"
                />

                <h2>
                  Selecciona la modalidad
                </h2>

              </div>

              <div className="modalities-grid-admin">

                {/* BIENVENIDA */}

                <div
                  className={`modality-card-admin ${selectedModality ===
                    "bienvenida"
                    ? "selected"
                    : ""
                    }`}
                  onClick={() =>
                    handleModalityChange(
                      "bienvenida"
                    )
                  }
                >

                  <div className="modality-content-admin">

                    <div className="modality-radio-admin">

                      <input
                        type="radio"
                        name="modalidad_seleccionada"
                        checked={
                          selectedModality ===
                          "bienvenida"
                        }
                        onChange={() =>
                          handleModalityChange(
                            "bienvenida"
                          )
                        }
                      />

                    </div>

                    <div className="modality-info-admin">

                      <h3>
                        Cóctel de bienvenida
                      </h3>

                      <p>
                        Mínimo 50 piezas
                      </p>

                    </div>

                  </div>

                </div>

                {/* HORAS */}

                <div
                  className={`modality-card-admin ${selectedModality ===
                    "horas"
                    ? "selected"
                    : ""
                    }`}
                  onClick={() =>
                    handleModalityChange(
                      "horas"
                    )
                  }
                >

                  <div className="modality-content-admin">

                    <div className="modality-radio-admin">

                      <input
                        type="radio"
                        name="modalidad_seleccionada"
                        checked={
                          selectedModality ===
                          "horas"
                        }
                        onChange={() =>
                          handleModalityChange(
                            "horas"
                          )
                        }
                      />

                    </div>

                    <div className="modality-info-admin">

                      <h3>
                        Horas ilimitadas
                      </h3>

                      <p>
                        Selecciona las horas
                        de servicio
                      </p>

                    </div>

                    <div
                      className="modality-select-wrapper-admin"
                      onClick={(e) =>
                        e.stopPropagation()
                      }
                    >

                      <select
                        className="hours-select-admin"
                        disabled={
                          selectedModality !==
                          "horas"
                        }
                        value={
                          selectedHours || ""
                        }
                        onChange={(e) =>
                          setSelectedHours(
                            e.target.value
                              ? Number(
                                e.target.value
                              )
                              : null
                          )
                        }
                      >

                        <option value="">
                          Selecciona horas
                        </option>

                        {Array.from(
                          {
                            length: 24,
                          },
                          (_, index) =>
                            index + 1
                        ).map((hours) => (

                          <option
                            key={hours}
                            value={hours}
                          >
                            {hours} {hours === 1 ? "hora" : "horas"}
                          </option>

                        ))}

                      </select>

                      <span className="hours-select-arrow-admin">

                        <ChevronDown
                          size={16}
                        />

                      </span>

                    </div>

                  </div>

                </div>

              </div>

            </div>

            {/* =================================================
                MOBILIARIO
            ================================================= */}

            <div
              className="form-card"
              style={{
                marginTop: "24px",
              }}
            >

              <div className="form-card-header">

                <Briefcase
                  size={20}
                  className="header-icon"
                />

                <h2>
                  Selecciona el mobiliario
                </h2>

              </div>

              {loadingMobiliarios ? (

                <div className="state-container">

                  <p>
                    Cargando mobiliarios...
                  </p>

                </div>

              ) : errorMobiliarios ? (

                <div className="state-container error">

                  <p>
                    {errorMobiliarios}
                  </p>

                </div>

              ) : mobiliarios.length === 0 ? (

                <div className="state-container empty">

                  <p>
                    No hay mobiliarios
                    disponibles.
                  </p>

                </div>

              ) : (

                <div className="mobiliarios-carousel-section-admin">

                  <div className="carousel-controls-wrapper-admin">

                    <button
                      type="button"
                      className="carousel-arrow-btn-admin prev-btn"
                      disabled={
                        mobiliarioCarruselIndex ===
                        0
                      }
                      onClick={() =>
                        setMobiliarioCarruselIndex(
                          (prev) =>
                            Math.max(
                              prev - 1,
                              0
                            )
                        )
                      }
                    >

                      <ChevronLeft
                        size={20}
                      />

                    </button>

                    <div className="carousel-track-container-admin">

                      <div
                        className="carousel-track-admin"
                        style={{
                          transform:
                            `translateX(-${mobiliarioCarruselIndex *
                            246
                            }px)`,
                        }}
                      >

                        {mobiliarios.map(
                          (mobiliario) => {

                            const mobiliarioId =
                              Number(
                                mobiliario.id_mobiliario
                              );

                            const isSelected =
                              selectedMobiliarioIds.includes(
                                mobiliarioId
                              );

                            return (

                              <div
                                key={
                                  mobiliarioId
                                }
                                className={`mobiliario-card-admin ${isSelected
                                  ? "selected"
                                  : ""
                                  }`}
                                onClick={() =>
                                  handleMobiliarioToggle(
                                    mobiliarioId
                                  )
                                }
                              >

                                <div className="mobiliario-img-admin">

                                  <img
                                    src={
                                      mobiliario.imagen
                                        ? `${API_URL}/${mobiliario.imagen}`
                                        : "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=800"
                                    }
                                    alt={
                                      mobiliario.nombre
                                    }
                                  />

                                </div>

                                <div className="mobiliario-info-admin">

                                  <h4>
                                    {
                                      mobiliario.nombre
                                    }
                                  </h4>

                                  <p className="mobiliario-desc-admin">

                                    Capacidad:{" "}
                                    {
                                      mobiliario.capacidad_personas
                                    }{" "}
                                    personas

                                  </p>

                                  <div className="mobiliario-price-status-admin">

                                    {Number(
                                      mobiliario.precio_extra ||
                                      0
                                    ) === 0 ? (

                                      <span className="price-included-badge-admin">
                                        Incluido
                                      </span>

                                    ) : (

                                      <span className="price-value-admin">

                                        $
                                        {Number(
                                          mobiliario.precio_extra
                                        ).toLocaleString(
                                          "es-MX"
                                        )}{" "}
                                        MXN

                                      </span>

                                    )}

                                  </div>

                                  <div className="mobiliario-select-control-admin">

                                    <div
                                      className={`mobiliario-checkbox-circle-admin ${isSelected
                                        ? "selected"
                                        : ""
                                        }`}
                                    />

                                    <span>
                                      {isSelected
                                        ? "Seleccionado"
                                        : "Seleccionar"}
                                    </span>

                                  </div>

                                </div>

                              </div>
                            );
                          }
                        )}

                      </div>

                    </div>

                    <button
                      type="button"
                      className="carousel-arrow-btn-admin next-btn"
                      disabled={
                        mobiliarioCarruselIndex >=
                        mobiliarios.length - 1
                      }
                      onClick={() =>
                        setMobiliarioCarruselIndex(
                          (prev) =>
                            Math.min(
                              prev + 1,
                              mobiliarios.length -
                              1
                            )
                        )
                      }
                    >

                      <ChevronRight
                        size={20}
                      />

                    </button>

                  </div>

                  {mobiliarios.length >
                    1 && (

                      <div className="carousel-indicators-admin">

                        {mobiliarios.map(
                          (_, index) => (

                            <button
                              key={index}
                              type="button"
                              className={`indicator-dot-admin ${mobiliarioCarruselIndex ===
                                index
                                ? "active"
                                : ""
                                }`}
                              onClick={() =>
                                setMobiliarioCarruselIndex(
                                  index
                                )
                              }
                            />

                          )
                        )}

                      </div>

                    )}

                  <div className="selected-furniture-counter-admin">

                    <Briefcase
                      size={16}
                      className="counter-icon-admin"
                    />

                    <span>
                      {selectedMobiliarioIds.length ===
                        0
                        ? "Ningún mobiliario seleccionado"
                        : selectedMobiliarioIds.length ===
                          1
                          ? "1 mobiliario seleccionado"
                          : `${selectedMobiliarioIds.length} mobiliarios seleccionados`}
                    </span>

                  </div>

                </div>
              )}

            </div>

            {/* =================================================
                COPEO DE CUBA
            ================================================= */}
            <div
              className="form-card"
              style={{
                marginTop: "24px",
              }}
            >
              <div className="form-card-header">
                <Martini
                  size={20}
                  className="header-icon"
                />
                <h2>Copeo de cuba</h2>
              </div>

              <div className="modalities-grid-admin">
                {/* AGREGAR */}
                <div
                  className={`modality-card-admin ${copeoCuba === "agregado" ? "selected" : ""
                    }`}
                  onClick={() => setCopeoCuba("agregado")}
                >
                  <div className="modality-content-admin">
                    <div className="modality-radio-admin">
                      <input
                        type="radio"
                        name="copeo_cuba_seleccionado"
                        checked={copeoCuba === "agregado"}
                        onChange={() => setCopeoCuba("agregado")}
                      />
                    </div>
                    <div className="modality-info-admin">
                      <h3>Agregar</h3>
                      <p>Añadir copeo de cuba al servicio</p>
                    </div>
                  </div>
                </div>

                {/* NO AGREGAR */}
                <div
                  className={`modality-card-admin ${copeoCuba === "no agregado" ? "selected" : ""
                    }`}
                  onClick={() => setCopeoCuba("no agregado")}
                >
                  <div className="modality-content-admin">
                    <div className="modality-radio-admin">
                      <input
                        type="radio"
                        name="copeo_cuba_seleccionado"
                        checked={copeoCuba === "no agregado"}
                        onChange={() => setCopeoCuba("no agregado")}
                      />
                    </div>
                    <div className="modality-info-admin">
                      <h3>No agregar</h3>
                      <p>No añadir copeo de cuba al servicio</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* =================================================
                ENLACES DE PAGO
            ================================================= */}
            <div
              className="form-card"
              style={{
                marginTop: "24px",
              }}
            >
              <div className="form-card-header">
                <Sparkles
                  size={20}
                  className="header-icon"
                />
                <h2>Enlaces de pago (Mercado Pago)</h2>
              </div>

              <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr", gap: "16px", marginTop: "16px" }}>
                <div className="input-field">
                  <label htmlFor="linkAnticipo">
                    Hipervínculo de pago - Anticipo
                  </label>
                  <div className="input-wrapper">
                    <input
                      type="text"
                      id="linkAnticipo"
                      className="crear-evento-input"
                      placeholder="https://link.mercadopago.com.mx/..."
                      value={linkAnticipo}
                      onChange={(e) => setLinkAnticipo(e.target.value)}
                    />
                  </div>
                </div>

                <div className="input-field">
                  <label htmlFor="linkLiquidacion">
                    Hipervínculo de pago - Liquidación completa
                  </label>
                  <div className="input-wrapper">
                    <input
                      type="text"
                      id="linkLiquidacion"
                      className="crear-evento-input"
                      placeholder="https://link.mercadopago.com.mx/..."
                      value={linkLiquidacion}
                      onChange={(e) => setLinkLiquidacion(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* ===================================================
              COLUMNA DERECHA
          =================================================== */}

          <div className="crear-evento-summary-col">

            <div className="summary-card-admin">

              <div className="summary-card-header-admin">

                <h2>
                  Resumen del evento
                </h2>

              </div>

              <div className="summary-body-admin">

                {/* SUBTOTAL */}

                <div className="summary-field-admin">

                  <label htmlFor="subtotal">
                    SUBTOTAL (MXN)
                  </label>

                  <div className="summary-input-wrapper-admin">

                    <span className="currency-prefix-admin">
                      $
                    </span>

                    <input
                      type="number"
                      id="subtotal"
                      className="summary-input-admin"
                      placeholder="Ej. 12000.00"
                      min="0"
                      step="0.01"
                      value={subtotal}
                      onChange={(e) =>
                        handleSubtotalChange(
                          e.target.value
                        )
                      }
                    />

                  </div>

                </div>

                {/* IVA */}

                <div className="summary-field-admin">

                  <label htmlFor="iva">
                    IVA (16%) (MXN)
                  </label>

                  <div className="summary-input-wrapper-admin">

                    <span className="currency-prefix-admin">
                      $
                    </span>

                    <input
                      type="number"
                      id="iva"
                      className="summary-input-admin"
                      placeholder="Ej. 1920.00"
                      min="0"
                      step="0.01"
                      value={iva}
                      onChange={(e) =>
                        handleIvaChange(
                          e.target.value
                        )
                      }
                    />

                  </div>

                </div>

                {/* EXTRA CÓCTEL */}

                <div className="summary-field-admin">

                  <label htmlFor="extra-coctel">
                    COSTO EXTRA CÓCTEL (MXN)
                  </label>

                  <div className="summary-input-wrapper-admin">

                    <span className="currency-prefix-admin">
                      $
                    </span>

                    <input
                      type="number"
                      id="extra-coctel"
                      className="summary-input-admin"
                      placeholder="Ej. 1500.00"
                      min="0"
                      step="0.01"
                      value={
                        extraCocktailCost
                      }
                      onChange={(e) =>
                        handleExtraCocktailCostChange(
                          e.target.value
                        )
                      }
                    />

                  </div>

                  <span className="summary-helper-text-admin">
                    Escribe el costo extra por
                    cóctel
                  </span>

                </div>

                {/* EXTRA MOBILIARIO */}

                <div className="summary-field-admin">

                  <label htmlFor="extra-mobiliario">
                    COSTO EXTRA MOBILIARIO (MXN)
                  </label>

                  <div className="summary-input-wrapper-admin">

                    <span className="currency-prefix-admin">
                      $
                    </span>

                    <input
                      type="number"
                      id="extra-mobiliario"
                      className="summary-input-admin"
                      placeholder="Ej. 2500.00"
                      min="0"
                      step="0.01"
                      value={
                        extraFurnitureCost
                      }
                      onChange={(e) =>
                        handleExtraFurnitureCostChange(
                          e.target.value
                        )
                      }
                    />

                  </div>

                  <span className="summary-helper-text-admin">
                    Escribe el costo extra por
                    mobiliario
                  </span>

                </div>

                {/* TOTAL */}

                <div className="summary-field-admin total-field-admin">

                  <label htmlFor="total-cotizacion">
                    TOTAL (MXN)
                  </label>

                  <div className="summary-input-wrapper-admin total-wrapper-admin">

                    <span className="currency-prefix-admin">
                      $
                    </span>

                    <input
                      type="number"
                      id="total-cotizacion"
                      className="summary-input-admin total-input-admin"
                      placeholder="Ej. 12000.00"
                      min="0"
                      step="0.01"
                      value={total}
                      onChange={(e) =>
                        handleTotalChange(
                          e.target.value
                        )
                      }
                    />

                  </div>

                </div>

                <div className="summary-divider-admin" />

                {/* USUARIO */}

                <div className="summary-field-admin">

                  <label htmlFor="resumen-usuario">
                    USUARIO
                  </label>

                  <div className="summary-input-wrapper-admin">

                    <input
                      type="text"
                      id="resumen-usuario"
                      className="summary-input-admin no-prefix-input-admin"
                      placeholder="Ej. cliente@barfest.com"
                      value={usuario}
                      onChange={(e) =>
                        setUsuario(
                          e.target.value
                        )
                      }
                    />

                  </div>

                </div>

                {/* CONTRASEÑA */}

                <div className="summary-field-admin">

                  <label htmlFor="resumen-password">
                    CONTRASEÑA
                  </label>

                  <div className="summary-input-wrapper-admin">

                    <input
                      type="password"
                      id="resumen-password"
                      className="summary-input-admin no-prefix-input-admin"
                      placeholder={
                        isEditMode
                          ? "Dejar vacío para conservar actual"
                          : "••••••••"
                      }
                      value={password}
                      onChange={(e) =>
                        setPassword(
                          e.target.value
                        )
                      }
                    />

                  </div>

                </div>

                {/* CREAR / GUARDAR */}

                <button
                  className="btn-create-event-admin"
                  disabled={!isFormValid}
                  onClick={handleCreateEvent}
                >
                  {isEditMode
                    ? "Guardar Cambios"
                    : "Crear evento y aprobar"}
                </button>

                {/* CANCELAR */}

                <button
                  type="button"
                  className="btn-cancel-summary-admin"
                  onClick={() =>
                    navigate(
                      "/admin/eventos"
                    )
                  }
                >
                  Cancelar
                </button>

                {/* NOTA */}

                <div className="summary-note-admin">

                  <span className="note-icon-admin">
                    ⚠
                  </span>

                  <div className="note-text-admin">

                    <h4>
                      Nota importante
                    </h4>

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

        </div>

      </div>

    </div>
  );
}
