import { useState, useEffect, useRef } from "react";
import { Filter } from "lucide-react";

import HeaderSection from "./components/HeaderSection";
import SelectedCounter from "./components/SelectedCounter";
import IncludedCarousel from "./components/IncludedCarousel";
import FlavorModal from "./components/FlavorModal";
import FilterModal from "./components/FilterModal";
import PremiumModal from "./components/PremiumModal";
import AdditionalSummary from "./components/AdditionalSummary";
import ConfirmSaveModal from "./components/ConfirmSaveModal";
import RequestStatusCard from "./components/RequestStatusCard";
import HistoryModal from "./components/HistoryModal";
import EmptyPremiumMessage from "./components/EmptyPremiumMessage";
import PackageChangeModal from "./components/PackageChangeModal";

import { useClientEvent } from "../hooks/useClientEvent";
import api from "../../../api/axios";

import "./Cocteles_pc.css";

<<<<<<< ours
// =====================================================
// CONFIGURACIÓN DE PAQUETES
// =====================================================

const PACKAGE_LIMITS = {
  basico: 4,
  medium: 4,
  premium: 4,
  diamante: 4,
};

// =====================================================
// NORMALIZAR NOMBRE DE PAQUETE
// =====================================================

=======
// TEMPORAL SOLO PARA PREVISUALIZACIÓN DEL DISEÑO
import { cocteles as coctelesMock } from "./data/cocteles.js";

// IDs base del catálogo de paquetes. Se usan para relacionar los cócteles
// devueltos por la API con el paquete contratado por el cliente.
// IDs base del catálogo de paquetes. Se usan para relacionar los cócteles
// devueltos por la API con el paquete contratado por el cliente.
const PACKAGE_LIMITS = { basico: 4, medium: 4, premium: 4, diamante: 4 };
>>>>>>> theirs
const normalizePackageName = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/^basica$/, "basico");

// =====================================================
// NORMALIZAR IDS DE PAQUETES
// =====================================================

const normalizePackageIds = (value) => {
  if (Array.isArray(value)) {
    return value.map(Number).filter(Number.isFinite);
  }

  if (typeof value !== "string") {
    return [];
  }

  try {
    const parsed = JSON.parse(value);

    if (Array.isArray(parsed)) {
      return parsed.map(Number).filter(Number.isFinite);
    }
  } catch {
<<<<<<< ours
    // Puede venir como "1,2,3"
  }

  return value
    .split(",")
    .map((id) => Number(id.trim()))
    .filter(Number.isFinite);
=======
    // The API can return GROUP_CONCAT values such as "1,2,3".
    return value
      .split(",")
      .map(Number)
      .filter(Number.isFinite);
  }
>>>>>>> theirs
};

// =====================================================
// COMPONENTE
// =====================================================

export default function Cocteles({ evento }) {
  const { data: eventData } = useClientEvent();

  const eventoActual =
    evento || eventData?.eventoSeleccionado;

  // ===================================================
  // DATOS DEL CATÁLOGO
  // ===================================================

  const [cocteles, setCocteles] = useState([]);
  const [paquetesPorId, setPaquetesPorId] = useState({});
  const [paqueteActual, setPaqueteActual] = useState("");
  const [selectedList, setSelectedList] = useState([]);
<<<<<<< ours

=======
  const [initialList, setInitialList] = useState([]);
>>>>>>> theirs
  const [loading, setLoading] = useState(true);

  // ===================================================
  // MODALES
  // ===================================================

  const [flavorModalOpen, setFlavorModalOpen] =
    useState(false);

  const [filterModalOpen, setFilterModalOpen] =
    useState(false);

  const [premiumModalOpen, setPremiumModalOpen] =
    useState(false);

  const [confirmModalOpen, setConfirmModalOpen] =
    useState(false);

  const [historyModalOpen, setHistoryModalOpen] =
    useState(false);

  const [packageChangeModalOpen, setPackageChangeModalOpen] =
    useState(false);

  // ===================================================
  // NOTIFICACIONES
  // ===================================================

  const [notification, setNotification] =
    useState(null);

  const [packageChangeRequested, setPackageChangeRequested] =
    useState(false);

  // ===================================================
  // ESTADO DE SOLICITUD
  // ===================================================

  const [requestStatus, setRequestStatus] =
    useState("draft");

  const [solicitudCambio, setSolicitudCambio] =
    useState(null);

  // ===================================================
  // FILTROS
  // ===================================================

  const [activeFilters, setActiveFilters] = useState({
    tipo: "todos",
    bases: [],
    sabores: [],
  });

  // ===================================================
  // CÓCTEL ACTIVO
  // ===================================================

  const [activeCocktail, setActiveCocktail] =
    useState(null);

  const [activePremiumCocktail, setActivePremiumCocktail] =
    useState(null);

  // ===================================================
  // HISTORIAL
  // ===================================================

  const [historyLog, setHistoryLog] = useState([
    {
      timestamp: new Date().toLocaleTimeString(),
      title: "Inicio",
      desc: "Borrador iniciado",
    },
  ]);

  // ===================================================
  // REFERENCIA PARA EVITAR NOTIFICACIONES DUPLICADAS
  // ===================================================

  const ultimaSolicitudNotificada = useRef(null);

  // ===================================================
  // NOTIFICACIÓN
  // ===================================================

  const showNotification = (msg, type = "info") => {
    setNotification({
      text: msg,
      type,
    });

    setTimeout(() => {
      setNotification(null);
    }, 3500);
  };

  // ===================================================
  // HISTORIAL
  // ===================================================

  const addHistoryLog = (title, desc) => {
    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    setHistoryLog((prev) => [
      {
        timestamp: time,
        title,
        desc,
      },
      ...prev,
    ]);
  };

  // =====================================================
  // CARGAR CATÁLOGO
  // =====================================================

  useEffect(() => {
    const cargarCatalogo = async () => {
      if (!eventoActual?.id_evento) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
<<<<<<< ours

        console.log(
          "Cargando catálogo para evento:",
          eventoActual
        );

        // -----------------------------------------------
        // 1. CARGAR CÓCTELES
        // -----------------------------------------------

        const resCocteles = await api.get("/cocteles");

        console.log(
          "Respuesta /cocteles:",
          resCocteles.data
        );

        const listaCocteles = Array.isArray(
          resCocteles.data
        )
          ? resCocteles.data
          : [];

        setCocteles(listaCocteles);

        // -----------------------------------------------
        // 2. CARGAR PAQUETES
        // -----------------------------------------------

        const resPaquetes = await api.get("/paquetes");

        console.log(
          "Respuesta /paquetes:",
          resPaquetes.data
        );

        const listaPaquetes = Array.isArray(
          resPaquetes.data
        )
          ? resPaquetes.data
          : [];

        // -----------------------------------------------
        // 3. CREAR MAPA DE PAQUETES
        // -----------------------------------------------

        const mapaPaquetes = {};

        listaPaquetes.forEach((paquete) => {
          mapaPaquetes[
            Number(paquete.id_paquete)
          ] = paquete.nombre_paquete;
        });

        console.log(
          "Mapa de paquetes:",
          mapaPaquetes
        );

        setPaquetesPorId(mapaPaquetes);

        // -----------------------------------------------
        // 4. ENCONTRAR PAQUETE DEL EVENTO
        // -----------------------------------------------

        if (eventoActual?.id_paquete) {
          const paqueteContratado =
            listaPaquetes.find(
              (paquete) =>
                Number(paquete.id_paquete) ===
                Number(eventoActual.id_paquete)
            );

          console.log(
            "Paquete contratado:",
            paqueteContratado
          );

          if (paqueteContratado) {
            const nombrePaquete =
              normalizePackageName(
                paqueteContratado.nombre_paquete
              );

            setPaqueteActual(nombrePaquete);
          } else {
            console.warn(
              "No se encontró el paquete del evento."
            );

            setPaqueteActual("");
          }
        } else {
          console.warn(
            "El evento no tiene id_paquete."
          );

          setPaqueteActual("");
=======
        if (!eventoActual?.id_evento) return;

        // 1. Obtener catálogo de cócteles reales y catálogo de paquetes
        const [coctelesRes, paquetesRes] = await Promise.all([
          api.get("/api/cocteles"),
          api.get("/paquetes")
        ]);

        // 2. Mapear paquetes
        let mapaActualizado = {};
        if (paquetesRes.data && Array.isArray(paquetesRes.data)) {
          mapaActualizado = paquetesRes.data.reduce((mapa, paquete) => {
            mapa[paquete.id_paquete] = normalizePackageName(
              paquete.nombre_paquete
            );
            return mapa;
          }, {});
          setPaquetesPorId(mapaActualizado);
        }

        const packageId =
          eventoActual?.id_paquete ||
          eventoActual?.paquete_id ||
          eventoActual?.paqueteId;
        const packageName =
          eventoActual?.paquete_nombre ||
          eventoActual?.nombre_paquete ||
          eventoActual?.paquete;
        setPaqueteActual(
          mapaActualizado[packageId] || normalizePackageName(packageName)
        );

        // 3. Procesar y mapear catálogo de cócteles con campos derivados de filtro
        if (coctelesRes.data && Array.isArray(coctelesRes.data)) {
          const derivedCocteles = coctelesRes.data.map((c) => {
            let ingredientesArray = [];
            if (Array.isArray(c.ingredientes)) {
              ingredientesArray = c.ingredientes;
            } else if (typeof c.ingredientes === "string") {
              try {
                ingredientesArray = JSON.parse(c.ingredientes);
              } catch {
                ingredientesArray = c.ingredientes.split(",").map(i => i.trim());
              }
            }

            let saboresArray = [];
            if (Array.isArray(c.sabores)) {
              saboresArray = c.sabores;
            } else if (typeof c.sabores === "string") {
              try {
                saboresArray = JSON.parse(c.sabores);
              } catch {
                saboresArray = c.sabores.split(",").map(s => s.trim());
              }
            }

            const desc = String(c.descripcion || "").toLowerCase();
            const name = String(c.nombre_coctel || "").toLowerCase();
            const isSinAlcohol = desc.includes("sin alcohol") || name.includes("mocktail") || desc.includes("mocktail");
            const alcohol = !isSinAlcohol;

            let baseAlcoholica = null;
            const combinedText = `${name} ${desc} ${ingredientesArray.join(" ")}`.toLowerCase();
            if (combinedText.includes("ron")) baseAlcoholica = "Ron";
            else if (combinedText.includes("tequila")) baseAlcoholica = "Tequila";
            else if (combinedText.includes("ginebra") || combinedText.includes("gin ")) baseAlcoholica = "Ginebra";
            else if (combinedText.includes("mezcal")) baseAlcoholica = "Mezcal";
            else if (combinedText.includes("whisky") || combinedText.includes("whiskey")) baseAlcoholica = "Whisky";
            else if (combinedText.includes("vodka")) baseAlcoholica = "Vodka";

            return {
              ...c,
              id: c.id || c.id_coctel,
              nombre: c.nombre_coctel,
              ingredientes: ingredientesArray,
              sabores: saboresArray,
              alcohol,
              baseAlcoholica,
              requiereSabor: saboresArray.length > 0,
              precioAdicional: null
            };
          });
          setCocteles(derivedCocteles);
        }

        // 4. Obtener selección existente del evento
        const selectionRes = await api.get(`/api/eventos/${eventoActual.id_evento}/cocteles`);
        if (selectionRes.data && Array.isArray(selectionRes.data)) {
          const mappedSelection = selectionRes.data.map(c => ({
            ...c,
            id: c.id_coctel,
            nombre: c.nombre_coctel,
            sabor: c.sabor,
            esAdicional: c.es_adicional === 1,
            precioAdicional: null
          }));
          setSelectedList(mappedSelection);
          setInitialList(mappedSelection);
>>>>>>> theirs
        }

        // 5. Cargar historial y estado de última solicitud
        const historyRes = await api.get(`/api/solicitudes-cambio/evento/${eventoActual.id_evento}`);
        if (historyRes.data && Array.isArray(historyRes.data)) {
          const mappedHistory = historyRes.data.map(h => ({
            timestamp: new Date(h.fecha_solicitud).toLocaleTimeString("es-MX", {
              hour: "2-digit",
              minute: "2-digit"
            }),
            title: h.tipo_cambio === "cocteles" ? "Selección de Cócteles" : "Cambio de Paquete",
            desc: h.descripcion || `Estado: ${h.estado}`,
            estado: h.estado
          }));
          setHistoryLog(mappedHistory);

          if (historyRes.data.length > 0) {
            const lastReq = historyRes.data[0];
            const statusMap = {
              "Pendiente": "pending",
              "Aprobada": "approved",
              "Rechazada": "change_required"
            };
            setRequestStatus(statusMap[lastReq.estado] || "draft");
          } else {
            setRequestStatus("draft");
          }
        }

      } catch (error) {
<<<<<<< ours
        console.error(
          "Error cargando catálogo de cócteles:",
          error
        );

        showNotification(
          "No se pudo cargar el catálogo de cócteles.",
          "error"
        );
=======
        console.error("Error al cargar datos de cócteles reales:", error);
>>>>>>> theirs
      } finally {
        setLoading(false);
      }
    };

    cargarCatalogo();
  }, [eventoActual]);

  // =====================================================
  // CONSULTAR ESTADO DE SOLICITUD
  // =====================================================

  useEffect(() => {
    const consultarSolicitud = async () => {
      if (!eventoActual?.id_evento) {
        return;
      }

      try {
        const res = await api.get(
          `/solicitudes-cambio/evento/${eventoActual.id_evento}`
        );

        const solicitudes = Array.isArray(res.data)
          ? res.data
          : [];

        // -----------------------------------------------
        // BUSCAR ÚLTIMA SOLICITUD DE CÓCTELES
        // -----------------------------------------------

        const solicitudCocteles = solicitudes
          .filter(
            (solicitud) =>
              String(
                solicitud.tipo_cambio || ""
              )
                .trim()
                .toLowerCase() === "cocteles"
          )
          .sort(
            (a, b) =>
              new Date(b.fecha_solicitud) -
              new Date(a.fecha_solicitud)
          )[0];

        if (!solicitudCocteles) {
          return;
        }

        setSolicitudCambio(
          solicitudCocteles
        );

        const estado = String(
          solicitudCocteles.estado || ""
        )
          .trim()
          .toLowerCase();

        console.log(
          "Estado solicitud cócteles:",
          estado
        );

        // ===============================================
        // SOLICITUD APROBADA
        // ===============================================

        if (estado === "aprobada") {
          setRequestStatus("confirmed");

          let coctelesAprobados = [];

          try {
            const datos =
              typeof solicitudCocteles.datos_nuevos ===
              "string"
                ? JSON.parse(
                    solicitudCocteles.datos_nuevos
                  )
                : solicitudCocteles.datos_nuevos;

            if (Array.isArray(datos)) {
              coctelesAprobados = datos.map(
                (cocktail) => ({
                  ...cocktail,
                  approvalStatus: "approved",
                  emoji:
                    cocktail.emoji || "🍹",
                })
              );
            }
          } catch (error) {
            console.error(
              "Error procesando cócteles aprobados:",
              error
            );
          }

          setSelectedList(
            coctelesAprobados
          );

          // ---------------------------------------------
          // NOTIFICACIÓN UNA SOLA VEZ
          // ---------------------------------------------

          if (
            ultimaSolicitudNotificada.current !==
            solicitudCocteles.id_solicitud
          ) {
            showNotification(
              "¡Tu selección de cócteles fue aprobada!",
              "success"
            );

            ultimaSolicitudNotificada.current =
              solicitudCocteles.id_solicitud;
          }

          return;
        }

        // ===============================================
        // SOLICITUD RECHAZADA
        // ===============================================

        if (estado === "rechazada") {
          setRequestStatus("draft");

          setSelectedList((prev) =>
            prev.map((cocktail) => ({
              ...cocktail,
              approvalStatus:
                "change_required",
            }))
          );

          return;
        }

        // ===============================================
        // SOLICITUD PENDIENTE
        // ===============================================

        if (
          estado === "pendiente" ||
          estado === "pendiente de revision" ||
          estado === "pendiente_de_revision"
        ) {
          setRequestStatus("pending");

          setSelectedList((prev) =>
            prev.map((cocktail) => ({
              ...cocktail,
              approvalStatus: "pending",
            }))
          );
        }
      } catch (error) {
        console.error(
          "Error consultando solicitud de cócteles:",
          error
        );
      }
    };

    consultarSolicitud();

    // Revisar cada 5 segundos
    const intervalo = setInterval(() => {
      consultarSolicitud();
    }, 5000);

    return () => {
      clearInterval(intervalo);
    };
  }, [eventoActual]);

  // =====================================================
  // FUNCIONES DE PAQUETES
  // =====================================================

  const isIncludedInPackage = (
    cocktail,
    pkg
  ) => {
    const pIds = normalizePackageIds(
      cocktail.paquetes_ids
    );

    return pIds.some(
      (id) =>
        normalizePackageName(
          paquetesPorId[id]
        ) ===
        normalizePackageName(pkg)
    );
  };

  const getMaxIncluidos = (pkg) => {
    return (
      PACKAGE_LIMITS[
        normalizePackageName(pkg)
      ] ?? 0
    );
  };

  const maxIncluidos =
    getMaxIncluidos(paqueteActual);

  const getPackageNames = (ids) => {
    const packageIds =
      normalizePackageIds(ids);

    return packageIds
      .map(
        (id) =>
          paquetesPorId[id]
      )
      .filter(Boolean);
  };

  // =====================================================
  // CÓCTELES INCLUIDOS
  // =====================================================

  const coctelesIncluidos =
    cocteles
      .filter((c) =>
        isIncludedInPackage(
          c,
          paqueteActual
        )
      )
      .map((c) => ({
        ...c,
        paquetesIncluidos:
          getPackageNames(
            c.paquetes_ids
          ),
      }));

  // =====================================================
  // CÓCTELES NO INCLUIDOS
  // =====================================================

  const coctelesNoIncluidosFiltrados =
    cocteles
      .filter(
        (c) =>
          !isIncludedInPackage(
            c,
            paqueteActual
          )
      )
      .filter((c) => {
        // ---------------------------------------------
        // TIPO DE ALCOHOL
        // ---------------------------------------------

        if (
          activeFilters.tipo ===
            "conAlcohol" &&
          !c.alcohol
        ) {
          return false;
        }

        if (
          activeFilters.tipo ===
            "sinAlcohol" &&
          c.alcohol
        ) {
          return false;
        }

        // ---------------------------------------------
        // BASE ALCOHÓLICA
        // ---------------------------------------------

        if (
          activeFilters.bases.length >
            0 &&
          !activeFilters.bases.includes(
            c.baseAlcoholica
          )
        ) {
          return false;
        }

        // ---------------------------------------------
        // SABORES
        // ---------------------------------------------

        if (
          activeFilters.sabores.length >
            0
        ) {
          const saboresCocktail =
            Array.isArray(c.sabores)
              ? c.sabores
              : typeof c.sabores ===
                  "string"
                ? c.sabores
                    .split(",")
                    .map((s) =>
                      s.trim()
                    )
                    .filter(Boolean)
                : [];

          const tieneSabor =
            saboresCocktail.some(
              (sabor) =>
                activeFilters.sabores.includes(
                  sabor
                )
            );

          if (!tieneSabor) {
            return false;
          }
        }

        return true;
      })
      .map((c) => {
        const pIds =
          normalizePackageIds(
            c.paquetes_ids
          );

        const primerId =
          pIds.length > 0
            ? pIds[0]
            : null;

        const paqueteNombre =
          primerId &&
          paquetesPorId[primerId]
            ? paquetesPorId[
                primerId
              ]
            : "Especial";

        return {
          ...c,

          badgeText: `Incluido en ${
            paqueteNombre
              .charAt(0)
              .toUpperCase() +
            paqueteNombre.slice(1)
          }`,

          paquetesIncluidos:
            getPackageNames(pIds),
        };
      });

  // =====================================================
  // FILTROS DISPONIBLES
  // =====================================================

  const availableBases = [
    "Tequila",
    "Ginebra",
    "Ron",
    "Mezcal",
    "Whisky",
    "Vodka",
  ];

  const availableFlavors =
    Array.from(
      new Set(
        cocteles.flatMap((c) => {
          if (
            Array.isArray(c.sabores)
          ) {
            return c.sabores;
          }

          if (
            typeof c.sabores ===
            "string"
          ) {
            return c.sabores
              .split(",")
              .map((s) =>
                s.trim()
              )
              .filter(Boolean);
          }

          return [];
        })
      )
    );

  const activeFiltersCount =
    (activeFilters.tipo !==
    "todos"
      ? 1
      : 0) +
    activeFilters.bases.length +
    activeFilters.sabores.length;

  // =====================================================
  // TOTAL DE ADICIONALES
  // =====================================================

  const totalAdicional =
    selectedList.reduce(
      (acc, item) => {
        if (
          item.approvalStatus ===
          "change_required"
        ) {
          return acc;
        }

        return (
          acc +
          Number(
            item.precioAdicional ||
              0
          )
        );
      },
      0
    );

  // =====================================================
  // SELECCIÓN BLOQUEADA
  // =====================================================

  const isSelectionLocked =
    requestStatus === "pending" ||
    requestStatus === "confirmed";

  // =====================================================
  // AGREGAR / REEMPLAZAR CÓCTEL
  // =====================================================

  const addOrReplaceCocktail = (
    newCocktail
  ) => {
    const rejectedIdx =
      selectedList.findIndex(
        (c) =>
          c.approvalStatus ===
          "change_required"
      );

    // -----------------------------------------------
    // REEMPLAZAR RECHAZADO
    // -----------------------------------------------

    if (rejectedIdx !== -1) {
      setSelectedList((prev) => {
        const copy = [...prev];

        copy[rejectedIdx] = {
          ...newCocktail,
          approvalStatus: "draft",
        };

        return copy;
      });

      showNotification(
        `"${newCocktail.nombre}" reemplazado correctamente.`,
        "success"
      );

      return;
    }

    // -----------------------------------------------
    // LÍMITE DE CÓCTELES
    // -----------------------------------------------

    if (
      selectedList.length >=
      maxIncluidos
    ) {
      showNotification(
        `Solo puedes elegir ${maxIncluidos} cócteles. Elimina uno para seleccionar otro.`,
        "info"
      );

      return;
    }

    // -----------------------------------------------
    // AGREGAR
    // -----------------------------------------------

    setSelectedList((prev) => [
      ...prev,
      {
        ...newCocktail,
        approvalStatus: "draft",
      },
    ]);

    showNotification(
      `"${newCocktail.nombre}" agregado correctamente.`,
      "success"
    );
  };

  // =====================================================
  // SELECCIONAR CÓCTEL INCLUIDO
  // =====================================================

  const handleSelectCocktail = (
    cocktail
  ) => {
    if (isSelectionLocked) {
      return;
    }

    const isAlreadySelected =
      selectedList.some(
        (item) =>
          item.id === cocktail.id &&
          item.approvalStatus !==
            "change_required"
      );

    if (isAlreadySelected) {
      return;
    }

    if (cocktail.requiereSabor) {
      setActiveCocktail(
        cocktail
      );

      setFlavorModalOpen(true);
    } else {
      addOrReplaceCocktail({
        ...cocktail,
        emoji: "🍹",
      });
    }
  };

  // =====================================================
  // SELECCIONAR CÓCTEL FUERA DEL PAQUETE
  // =====================================================

  const handleSelectOutOfPackage = (
    cocktail
  ) => {
    if (isSelectionLocked) {
      return;
    }

    setActivePremiumCocktail(
      cocktail
    );

    setPremiumModalOpen(true);
  };

  // =====================================================
  // AGREGAR ADICIONAL
  // =====================================================

  const handleAddPremiumAdditional = (
    cocktail
  ) => {
    if (!cocktail) {
      return;
    }

    setPremiumModalOpen(false);

    if (cocktail.requiereSabor) {
      setActiveCocktail({
        ...cocktail,
        esAdicional: true,
        precioAdicional:
          cocktail.precioAdicional,
      });

      setFlavorModalOpen(true);
    } else {
      addOrReplaceCocktail({
        ...cocktail,
        esAdicional: true,
        precioAdicional:
          cocktail.precioAdicional,
        emoji: "🍸",
      });
    }

    setActivePremiumCocktail(
      null
    );
  };

  // =====================================================
  // CONFIRMAR SABOR
  // =====================================================

  const handleConfirmFlavor = (
    flavor
  ) => {
    if (!activeCocktail) {
      return;
    }

    addOrReplaceCocktail({
      ...activeCocktail,
      sabor: flavor,
      emoji: "🍹",
    });

    setActiveCocktail(null);
    setFlavorModalOpen(false);
  };

  // =====================================================
  // ELIMINAR CÓCTEL
  // =====================================================

  const handleRemoveCocktail = (
    index
  ) => {
    if (isSelectionLocked) {
      return;
    }

<<<<<<< ours
    setSelectedList((prev) =>
      prev.filter(
        (_, idx) => idx !== index
      )
    );
  };

  // =====================================================
  // GUARDAR SELECCIÓN
  // =====================================================
=======
    try {
      const datosNuevos = selectedList.map((cocktail) => ({
        id: cocktail.id,
        nombre: cocktail.nombre,
        sabor: cocktail.sabor || null,
        esAdicional: cocktail.esAdicional || false,
        precioAdicional: null,
      }));

      await api.post("/api/solicitudes-cambio", {
        id_evento: eventoActual.id_evento,
        tipo_cambio: "cocteles",
        descripcion:
          "El cliente realizó una selección de cócteles para su evento.",
        datos_anteriores: JSON.stringify(initialList),
        datos_nuevos: JSON.stringify(datosNuevos),
      });
>>>>>>> theirs

  const handleSaveSelection =
    async () => {
      if (
        !eventoActual?.id_evento
      ) {
        showNotification(
          "No se encontró el evento para enviar la selección.",
          "error"
        );

        return;
      }

      if (
        selectedList.length === 0
      ) {
        showNotification(
          "Debes seleccionar al menos un cóctel.",
          "info"
        );

        return;
      }

      try {
        const datosNuevos =
          selectedList.map(
            (cocktail) => ({
              id: cocktail.id,

              nombre:
                cocktail.nombre,

              sabor:
                cocktail.sabor ||
                null,

              esAdicional:
                cocktail.esAdicional ||
                false,

              precioAdicional:
                Number(
                  cocktail.precioAdicional ||
                    0
                ),
            })
          );

<<<<<<< ours
        await api.post(
          "/solicitudes-cambio",
          {
            id_evento:
              eventoActual.id_evento,

            tipo_cambio:
              "cocteles",

            descripcion:
              "El cliente realizó una selección de cócteles para su evento.",

            datos_anteriores:
              JSON.stringify({}),

            datos_nuevos:
              JSON.stringify(
                datosNuevos
              ),
          }
        );

        setSelectedList(
          (prev) =>
            prev.map((c) => ({
              ...c,
              approvalStatus:
                "pending",
            }))
        );

        setRequestStatus(
          "pending"
        );

        addHistoryLog(
          "Selección enviada",
          "Tu selección de cócteles fue enviada para revisión."
        );

        showNotification(
          "Tu selección fue enviada correctamente.",
          "success"
        );
      } catch (error) {
        console.error(
          "Error enviando selección:",
          error
        );

        showNotification(
          "No se pudo enviar la selección. Inténtalo nuevamente.",
          "error"
        );
      }
    };

  // =====================================================
  // SOLICITAR CAMBIO DE PAQUETE
  // =====================================================

  const handlePackageChangeRequest =
    async () => {
      if (
        !eventoActual?.id_evento
      ) {
        showNotification(
          "No se encontró el evento para solicitar el cambio de paquete.",
          "error"
        );

        return;
      }

      try {
        await api.post(
          "/solicitudes-cambio",
          {
            id_evento:
              eventoActual.id_evento,

            tipo_cambio:
              "paquete",
=======
  const handlePackageChangeRequest = async () => {
    if (!eventoActual?.id_evento) {
      showNotification(
        "No se encontró el evento para solicitar el cambio de paquete.",
        "error",
      );
      return;
    }
    try {
      await api.post("/api/solicitudes-cambio", {
        id_evento: eventoActual.id_evento,
        tipo_cambio: "paquete",
        descripcion: `Solicitud de cambio desde el paquete ${paqueteActual}.`,
        datos_anteriores: JSON.stringify({ paquete: paqueteActual }),
        datos_nuevos: JSON.stringify({ paquete: "Solicitado (revisión con asesor)" }),
      });
      setPackageChangeRequested(true);
      showNotification("Solicitud de cambio de paquete enviada.", "success");
    } catch (error) {
      console.error("Error al solicitar cambio de paquete:", error);
      showNotification(
        "No se pudo enviar la solicitud de cambio de paquete.",
        "error",
      );
    }
  };
>>>>>>> theirs

            descripcion: `Solicitud de cambio desde el paquete ${paqueteActual}.`,

            datos_anteriores:
              JSON.stringify({
                paquete:
                  paqueteActual,
              }),

            datos_nuevos:
              JSON.stringify({}),
          }
        );

        setPackageChangeRequested(
          true
        );

        setPackageChangeModalOpen(
          false
        );

        showNotification(
          "Solicitud de cambio de paquete enviada.",
          "success"
        );
      } catch (error) {
        console.error(
          "Error al solicitar cambio de paquete:",
          error
        );

        showNotification(
          "No se pudo enviar la solicitud de cambio de paquete.",
          "error"
        );
      }
    };

  // =====================================================
  // PAQUETE DIAMANTE
  // =====================================================

  const isDiamante =
    normalizePackageName(
      paqueteActual
    ) === "diamante";

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div
        className="cocteles-container"
        style={{
          textAlign: "center",
          padding: "60px",
        }}
      >
        Cargando catálogo...
      </div>
    );
  }

  // =====================================================
  // SIN EVENTO
  // =====================================================

  if (!eventoActual) {
    return (
      <div
        className="cocteles-container"
        style={{
          textAlign: "center",
          padding: "60px",
        }}
      >
        No se encontró el evento del cliente.
      </div>
    );
  }

  // =====================================================
  // SIN PAQUETE
  // =====================================================

  if (!paqueteActual) {
    return (
      <div
        className="cocteles-container"
        style={{
          textAlign: "center",
          padding: "60px",
        }}
      >
        No se encontró el paquete contratado
        para este evento.
      </div>
    );
  }

  // =====================================================
  // RENDER PRINCIPAL
  // =====================================================

  return (
    <div className="cocteles-container">

      {/* ================================================
          NOTIFICACIÓN
      ================================================= */}

      {notification && (
        <div
          className={`toast-notification toast-${notification.type}`}
        >
          {notification.text}
        </div>
      )}

      {/* ================================================
          HEADER
      ================================================= */}

      <HeaderSection />

      {/* ================================================
          ESTADO DE SOLICITUD
      ================================================= */}

      {requestStatus !== "draft" && (
        <RequestStatusCard
          status={requestStatus}
          approvedCount={
            selectedList.filter(
              (c) =>
                c.approvalStatus ===
                "approved"
            ).length
          }
          totalCount={
            selectedList.length
          }
          onOpenHistory={() =>
            setHistoryModalOpen(true)
          }
        />
      )}

      {/* ================================================
          CONTADOR
      ================================================= */}

      <SelectedCounter
        selectedList={selectedList}
        maxIncluidos={maxIncluidos}
        onRemove={handleRemoveCocktail}
        requestStatus={requestStatus}
      />

      {/* ================================================
          BOTÓN ENVIAR
      ================================================= */}

      {requestStatus === "draft" && (
        <div
          className="filter-actions-row"
          style={{
            justifyContent: "flex-end",
          }}
        >
          <button
            className="btn-filter-trigger active"
            disabled={
              selectedList.length === 0
            }
            onClick={() =>
              setConfirmModalOpen(true)
            }
          >
            Enviar selección
          </button>
        </div>
      )}

      {/* ================================================
          CÓCTELES INCLUIDOS
      ================================================= */}

      <div className="catalogo-section">

        <h2 className="catalogo-title">
          Incluidos en tu paquete{" "}
          {paqueteActual.toUpperCase()}
        </h2>

        <p className="catalogo-subtitle">
          Elige los cócteles incluidos
          en tu paquete contratado.
        </p>

        <IncludedCarousel
          coctelesList={
            coctelesIncluidos
          }
          onSelectCocktail={
            handleSelectCocktail
          }
          selectedList={
            selectedList
          }
        />

      </div>

      {/* ================================================
          MÁS OPCIONES
      ================================================= */}

      <div
        className="catalogo-section"
        style={{
          marginTop: "24px",
        }}
      >

        <h2 className="catalogo-title">
          ¿Buscas más opciones?
        </h2>

        <p className="catalogo-subtitle">
          Explora nuestra selección
          completa de cócteles
        </p>

        {/* FILTROS */}

        {!isDiamante && (
          <div className="filter-actions-row">

            <button
              className={`btn-filter-trigger ${
                activeFiltersCount > 0
                  ? "active"
                  : ""
              }`}
              onClick={() =>
                setFilterModalOpen(true)
              }
            >
              <Filter size={14} />

              <span>
                Filtros{" "}
                {activeFiltersCount > 0
                  ? `(${activeFiltersCount})`
                  : ""}
              </span>
            </button>

          </div>
        )}

        {/* CÓCTELES FUERA DEL PAQUETE */}

        {isDiamante ? (
          <EmptyPremiumMessage />
        ) : (
          <IncludedCarousel
            coctelesList={
              coctelesNoIncluidosFiltrados
            }
            onSelectCocktail={
              handleSelectOutOfPackage
            }
            selectedList={
              selectedList
            }
            isOutOfPackage={true}
          />
        )}

      </div>

      {/* ================================================
          RESUMEN DE ADICIONALES
      ================================================= */}

      <AdditionalSummary
        selectedList={
          selectedList
        }
        totalAdicional={
          totalAdicional
        }
        requestStatus={
          requestStatus
        }
      />

      {/* ================================================
          MODAL SABOR
      ================================================= */}

      <FlavorModal
        isOpen={
          flavorModalOpen
        }
        onClose={() => {
          setFlavorModalOpen(false);
          setActiveCocktail(null);
        }}
        onConfirm={
          handleConfirmFlavor
        }
        cocktail={
          activeCocktail
        }
      />

      {/* ================================================
          MODAL FILTROS
      ================================================= */}

      <FilterModal
        isOpen={
          filterModalOpen
        }
        onClose={() =>
          setFilterModalOpen(false)
        }
        onApply={(filters) =>
          setActiveFilters(filters)
        }
        onClear={() =>
          setActiveFilters({
            tipo: "todos",
            bases: [],
            sabores: [],
          })
        }
        currentFilters={
          activeFilters
        }
        availableBases={
          availableBases
        }
        availableFlavors={
          availableFlavors
        }
      />

      {/* ================================================
          MODAL PREMIUM
      ================================================= */}

      <PremiumModal
        isOpen={
          premiumModalOpen
        }
        onClose={() => {
          setPremiumModalOpen(false);
          setActivePremiumCocktail(null);
        }}
        cocktail={
          activePremiumCocktail
        }
        isLimitReached={
          selectedList.length >=
          maxIncluidos
        }
        packageChangeRequested={
          packageChangeRequested
        }
        onUpgradePackage={() => {
          setPremiumModalOpen(false);
          setPackageChangeModalOpen(true);
        }}
        onAddAdditional={() =>
          handleAddPremiumAdditional(
            activePremiumCocktail
          )
        }
      />

      {/* ================================================
          CONFIRMAR GUARDADO
      ================================================= */}

      <ConfirmSaveModal
        isOpen={
          confirmModalOpen
        }
        onClose={() =>
          setConfirmModalOpen(false)
        }
        onConfirm={() => {
          setConfirmModalOpen(false);
          handleSaveSelection();
        }}
        totalCount={
          selectedList.length
        }
        additionalCount={
          selectedList.filter(
            (item) =>
              item.esAdicional
          ).length
        }
        totalAdicional={
          totalAdicional
        }
      />

      {/* ================================================
          HISTORIAL
      ================================================= */}

      <HistoryModal
        isOpen={
          historyModalOpen
        }
        onClose={() =>
          setHistoryModalOpen(false)
        }
        historyLog={
          historyLog
        }
      />

      {/* ================================================
          CAMBIO DE PAQUETE
      ================================================= */}

      <PackageChangeModal
        isOpen={
          packageChangeModalOpen
        }
        onClose={() =>
          setPackageChangeModalOpen(false)
        }
        onConfirm={
          handlePackageChangeRequest
        }
      />

    </div>
  );
}
