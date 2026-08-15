import { useState, useEffect, useRef, useMemo } from "react";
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
import SolicitarMasCoctelesModal from "./components/SolicitarMasCoctelesModal";

import { useClientEvent } from "../hooks/useClientEvent";
import api from "../../../api/axios";

import "./Cocteles_pc.css";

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
    // Puede venir como "1,2,3"
  }

  return value
    .split(",")
    .map(Number)
    .filter(Number.isFinite);
};

// =====================================================
// COMPONENTE
// =====================================================

export default function Cocteles({ evento }) {
  const { data: eventData } = useClientEvent();

  const eventoActual = evento || eventData?.eventoSeleccionado;

  // ===================================================
  // DATOS DEL CATÁLOGO
  // ===================================================

  const [cocteles, setCocteles] = useState([]);
  const [paquetesPorId, setPaquetesPorId] = useState({});
  const [coloresPaquetePorId, setColoresPaquetePorId] = useState({});
  const [paqueteActual, setPaqueteActual] = useState("");
  const [selectedList, setSelectedList] = useState([]);
  const [initialList, setInitialList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [maxCocteles, setMaxCocteles] = useState(null);

  // ===================================================
  // MODALES
  // ===================================================

  const [flavorModalOpen, setFlavorModalOpen] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [premiumModalOpen, setPremiumModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [packageChangeModalOpen, setPackageChangeModalOpen] = useState(false);
  const [moreCoctelesModalOpen, setMoreCoctelesModalOpen] = useState(false);
  const [loadingSolicitudMas, setLoadingSolicitudMas] = useState(false);

  // ===================================================
  // NOTIFICACIONES
  // ===================================================

  const [notification, setNotification] = useState(null);

  const [packageChangeRequested, setPackageChangeRequested] = useState(false);

  // ===================================================
  // ESTADO DE SOLICITUD
  // ===================================================

  const [requestStatus, setRequestStatus] = useState("draft");
  const [solicitudCambio, setSolicitudCambio] = useState(null);

  // Estado de carga para el botón "Confirmar elección"
  const [isConfirmingEleccion, setIsConfirmingEleccion] = useState(false);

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

  const [activeCocktail, setActiveCocktail] = useState(null);
  const [activePremiumCocktail, setActivePremiumCocktail] = useState(null);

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

  const getSolicitudNotificada = () => {
    if (!eventoActual?.id_evento) {
      return null;
    }

    return sessionStorage.getItem(
      `solicitud_cocteles_notificada_${eventoActual.id_evento}`
    );
  };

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

        // =================================================
        // 1. CARGAR CÓCTELES Y PAQUETES
        // =================================================

        const [coctelesRes, paquetesRes] = await Promise.all([
          api.get("/api/cocteles"),
          api.get("/paquetes"),
        ]);

        // =================================================
        // 2. MAPEAR PAQUETES
        // =================================================

        let mapaActualizado = {};
        let coloresActualizados = {};

        if (
          paquetesRes.data &&
          Array.isArray(paquetesRes.data)
        ) {
          mapaActualizado = paquetesRes.data.reduce(
            (mapa, paquete) => {
              mapa[paquete.id_paquete] =
                normalizePackageName(
                  paquete.nombre_paquete
                );

              return mapa;
            },
            {}
          );

          coloresActualizados = paquetesRes.data.reduce(
            (mapa, paquete) => {
              mapa[paquete.id_paquete] =
                paquete.color_paquete ||
                paquete.color ||
                "#cccccc";

              return mapa;
            },
            {}
          );

          setPaquetesPorId(mapaActualizado);
          setColoresPaquetePorId(coloresActualizados);
        }

        // =================================================
        // 3. IDENTIFICAR PAQUETE ACTUAL
        // =================================================

        const packageId =
          eventoActual?.id_paquete ||
          eventoActual?.paquete_id ||
          eventoActual?.paqueteId;

        const packageName =
          eventoActual?.paquete_nombre ||
          eventoActual?.nombre_paquete ||
          eventoActual?.paquete;

        setPaqueteActual(
          mapaActualizado[packageId] ||
          normalizePackageName(packageName)
        );

        // =================================================
        // 4. PROCESAR CÓCTELES
        // =================================================

        if (
          coctelesRes.data &&
          Array.isArray(coctelesRes.data)
        ) {
          const derivedCocteles = coctelesRes.data.map(
            (c) => {
              let ingredientesArray = [];

              if (Array.isArray(c.ingredientes)) {
                ingredientesArray = c.ingredientes;
              } else if (
                typeof c.ingredientes === "string"
              ) {
                try {
                  ingredientesArray = JSON.parse(
                    c.ingredientes
                  );
                } catch {
                  ingredientesArray =
                    c.ingredientes
                      .split(",")
                      .map((i) => i.trim());
                }
              }

              let saboresArray = [];

              if (Array.isArray(c.sabores)) {
                saboresArray = c.sabores;
              } else if (
                typeof c.sabores === "string"
              ) {
                try {
                  saboresArray = JSON.parse(c.sabores);
                } catch {
                  saboresArray = c.sabores
                    .split(",")
                    .map((s) => s.trim());
                }
              }

              const desc = String(
                c.descripcion || ""
              ).toLowerCase();

              const name = String(
                c.nombre_coctel || ""
              ).toLowerCase();

              const isSinAlcohol =
                desc.includes("sin alcohol") ||
                name.includes("mocktail") ||
                desc.includes("mocktail");

              const alcohol = !isSinAlcohol;

              let baseAlcoholica = null;

              const combinedText =
                `${name} ${desc} ${ingredientesArray.join(
                  " "
                )}`.toLowerCase();

              if (combinedText.includes("ron")) {
                baseAlcoholica = "Ron";
              } else if (
                combinedText.includes("tequila")
              ) {
                baseAlcoholica = "Tequila";
              } else if (
                combinedText.includes("ginebra") ||
                combinedText.includes("gin ")
              ) {
                baseAlcoholica = "Ginebra";
              } else if (
                combinedText.includes("mezcal")
              ) {
                baseAlcoholica = "Mezcal";
              } else if (
                combinedText.includes("whisky") ||
                combinedText.includes("whiskey")
              ) {
                baseAlcoholica = "Whisky";
              } else if (
                combinedText.includes("vodka")
              ) {
                baseAlcoholica = "Vodka";
              }

              return {
                ...c,
                id: c.id || c.id_coctel,
                nombre: c.nombre_coctel,
                ingredientes: ingredientesArray,
                sabores: saboresArray,
                alcohol,
                baseAlcoholica,
                requiereSabor:
                  saboresArray.length > 0,
                precioAdicional: null,
              };
            }
          );

          setCocteles(derivedCocteles);
        }

        // =================================================
        // 5. OBTENER SELECCIÓN EXISTENTE DEL EVENTO
        // =================================================

        try {
          const selectionRes = await api.get(
            `/api/eventos/${eventoActual.id_evento}/cocteles`
          );

          if (
            selectionRes.data &&
            Array.isArray(selectionRes.data)
          ) {
            const mappedSelection =
              selectionRes.data.map((c) => ({
                ...c,
                id: c.id_coctel,
                nombre: c.nombre_coctel,
                sabor: c.sabor,
                esAdicional:
                  c.es_adicional === 1,
                precioAdicional: null,
              }));

            setSelectedList(mappedSelection);
            setInitialList(mappedSelection);
          }
        } catch (selectionError) {
          console.warn(
            "No se pudo cargar la selección existente:",
            selectionError
          );
        }

        // =================================================
        // 6. CARGAR HISTORIAL DE SOLICITUDES
        // =================================================

        try {
          const historyRes = await api.get(
            `/api/solicitudes-cambio/evento/${eventoActual.id_evento}`
          );

          if (
            historyRes.data &&
            Array.isArray(historyRes.data)
          ) {
            const mappedHistory =
              historyRes.data.map((h) => ({
                timestamp: new Date(
                  h.fecha_solicitud
                ).toLocaleTimeString("es-MX", {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
                title:
                  h.tipo_cambio === "cocteles"
                    ? "Selección de Cócteles"
                    : "Cambio de Paquete",
                desc:
                  h.descripcion ||
                  `Estado: ${h.estado}`,
                estado: h.estado,
              }));

            setHistoryLog(mappedHistory);

            if (historyRes.data.length > 0) {
              const lastReq =
                historyRes.data[0];

              const statusMap = {
                Pendiente: "pending",
                Aprobada: "confirmed",
                Rechazada: "change_required",
              };

              setRequestStatus(
                statusMap[lastReq.estado] ||
                "draft"
              );
            } else {
              setRequestStatus("draft");
            }
          }
        } catch (historyError) {
          console.warn(
            "No se pudo cargar el historial:",
            historyError
          );
        }
      } catch (error) {
        console.error(
          "Error al cargar datos de cócteles:",
          error
        );

        showNotification(
          "No se pudo cargar el catálogo de cócteles.",
          "error"
        );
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
          `/api/solicitudes-cambio/evento/${eventoActual.id_evento}`
        );

        const solicitudes = Array.isArray(res.data)
          ? res.data
          : [];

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

        if (estado === "aprobada") {
          try {
            const datos =
              typeof solicitudCocteles.datos_nuevos === "string"
                ? JSON.parse(solicitudCocteles.datos_nuevos)
                : solicitudCocteles.datos_nuevos;

            // ==========================================
            // SOLICITUD DE MÁS CÓCTELES
            // ==========================================
            const esSolicitudCantidad =
              datos &&
              !Array.isArray(datos) &&
              (
                datos.cantidad_solicitada !== undefined ||
                datos.cantidad_actual !== undefined ||
                datos.cocteles_solicitados !== undefined
              );

            if (esSolicitudCantidad) {

              const nuevaCantidad = Number(
                datos.cantidad_solicitada
              );

              if (
                Number.isFinite(nuevaCantidad) &&
                nuevaCantidad > 0
              ) {
                setMaxCocteles(nuevaCantidad);
              }

              console.log(
                "Solicitud de cantidad de cócteles aprobada:",
                datos
              );

              // IMPORTANTE:
              // NO reemplazar selectedList.
              // La selección actual debe mantenerse.

              setSelectedList((prev) =>
                prev.map((cocktail) => ({
                  ...cocktail,
                  approvalStatus: "approved",
                }))
              );

              // La solicitud ya terminó.
              // El cliente puede seguir trabajando.
              setRequestStatus("confirmed");

            } else if (Array.isArray(datos)) {

              // ==========================================
              // SOLICITUD NORMAL DE SELECCIÓN
              // ==========================================

              const coctelesAprobados = datos.map(
                (cocktail) => ({
                  ...cocktail,
                  approvalStatus: "approved",
                  emoji: cocktail.emoji || "🍹",
                })
              );

              setSelectedList(coctelesAprobados);

              setRequestStatus("confirmed");
            }

          } catch (error) {

            console.error(
              "Error procesando solicitud aprobada:",
              error
            );
          }

          const solicitudId = Number(
            solicitudCocteles.id_solicitud
          );

          const solicitudNotificada = getSolicitudNotificada();

          if (
            solicitudNotificada !== String(solicitudId)
          ) {
            showNotification(
              "¡Tu solicitud fue aprobada!",
              "success"
            );

            // Guardar en memoria del componente
            ultimaSolicitudNotificada.current = solicitudId;

            // Guardar aunque el componente se vuelva a montar
            sessionStorage.setItem(
              `solicitud_cocteles_notificada_${eventoActual.id_evento}`,
              String(solicitudId)
            );
          }

          return;
        }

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

    const intervalo = setInterval(() => {
      consultarSolicitud();
    }, 500000);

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


  // maxIncluidos: usa el estado dinámico maxCocteles cuando existe
  // (se actualiza en tiempo real al aprobar solicitudes de cantidad).
  // Si aún no hay solicitud aprobada, usa el límite del paquete (4 base).
  const maxIncluidos =
    maxCocteles !== null
      ? maxCocteles
      : getMaxIncluidos(paqueteActual);

  // ===================================================
  // DETECTAR CAMBIOS NO GUARDADOS
  // Compara la selección actual con la última guardada
  // en BD (initialList). Cuando son iguales, la selección
  // está confirmada; cuando difieren hay cambios pendientes.
  // Necesario para el botón "Confirmar elección".
  // ===================================================

  const hasUnsavedChanges = useMemo(() => {
    if (selectedList.length !== initialList.length) return true;
    const initialIds = new Set(
      initialList.map((c) => c.id || c.id_coctel)
    );
    return selectedList.some(
      (c) => !initialIds.has(c.id || c.id_coctel)
    );
  }, [selectedList, initialList]);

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

  const getPackageColors = (ids) => {
    const packageIds =
      normalizePackageIds(ids);

    return packageIds
      .map((id) => ({
        id,
        nombre: paquetesPorId[id],
        color:
          coloresPaquetePorId[id] ||
          "#cccccc",
      }))
      .filter((paquete) => paquete.nombre);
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

        paquetesColores:
          getPackageColors(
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

        if (
          activeFilters.bases.length >
          0 &&
          !activeFilters.bases.includes(
            c.baseAlcoholica
          )
        ) {
          return false;
        }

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

          badgeText: `Incluido en ${paqueteNombre
            .charAt(0).toUpperCase() +
            paqueteNombre.slice(1)
            }`,

          paquetesIncluidos:
            getPackageNames(pIds),

          paquetesColores:
            getPackageColors(pIds),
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

  // isSelectionLocked: bloquea la selección mientras hay una
  // solicitud pendiente de revisión del administrador.
  // Cuando se aprueba (confirmed) la selección vuelve a estar libre.
  const isSelectionLocked =
    requestStatus === "pending";

  // Solo se bloquea cuando la solicitud está pendiente.
  // Si ya fue aprobada (confirmed) el cliente puede solicitar más.
  const isMasCoctelesLocked = requestStatus === "pending";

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

    setSelectedList((prev) =>
      prev.filter(
        (_, idx) => idx !== index
      )
    );
  };

  // =====================================================
  // CONFIRMAR ELECCIÓN DIRECTAMENTE EN evento_coctel
  // =====================================================

  const handleConfirmarEleccion = async () => {
    if (!eventoActual?.id_evento) {
      showNotification(
        "No se encontró el evento para guardar la selección.",
        "error"
      );
      return;
    }

    if (selectedList.length === 0) {
      showNotification(
        "Debes seleccionar al menos un cóctel.",
        "info"
      );
      return;
    }

    try {
      setIsConfirmingEleccion(true);

      // Extraer IDs de la selección actual
      const coctelIds = selectedList.map(
        (c) => c.id || c.id_coctel
      );

      await api.put(
        `/api/eventos/${eventoActual.id_evento}/cocteles`,
        { coctelIds }
      );

      // Actualizar la línea base: ahora lo guardado ES lo actual
      setInitialList([...selectedList]);

      addHistoryLog(
        "Elección confirmada",
        `${selectedList.length} cóctel${selectedList.length !== 1 ? "es" : ""} guardados directamente.`
      );

      showNotification(
        "¡Elección confirmada y guardada correctamente!",
        "success"
      );
    } catch (error) {
      console.error("Error confirmando elección:", error);

      // Mostrar el mensaje que devuelve el backend (límite, permisos, etc.)
      const msg =
        error?.response?.data?.mensaje ||
        "No se pudo confirmar la elección. Inténtalo nuevamente.";

      showNotification(msg, "error");
    } finally {
      setIsConfirmingEleccion(false);
    }
  };

  // =====================================================
  // GUARDAR SELECCIÓN
  // =====================================================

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

        await api.post(
          "/api/solicitudes-cambio",
          {
            id_evento:
              eventoActual.id_evento,

            tipo_cambio:
              "cocteles",

            descripcion:
              "El cliente realizó una selección de cócteles para su evento.",

            datos_anteriores:
              JSON.stringify(
                initialList
              ),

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
          "/api/solicitudes-cambio",
          {
            id_evento:
              eventoActual.id_evento,

            tipo_cambio:
              "paquete",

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
  // SOLICITAR MÁS CÓCTELES
  // =====================================================

  const handleSolicitarMasCocteles = async ({
    cantidadAdicional,
    cantidadSolicitada,
    coctelesDeseados,
    comentario,
  }) => {
    if (!eventoActual?.id_evento) {
      showNotification(
        "No se encontró el evento para enviar la solicitud.",
        "error"
      );
      return;
    }

    try {
      setLoadingSolicitudMas(true);

      const cantidadActual = selectedList.length;
      // cantidadSolicitada y cantidadAdicional vienen calculados desde el modal

      // Representación legible de los cócteles deseados (sin datos innecesarios)
      const coctelesIndicados = coctelesDeseados.map((c) => ({
        id: c.id,
        nombre: c.nombre,
      }));

      // PAYLOAD — compatible con solicitudCambio.controller.js:
      // - id_cliente viene del JWT (req.usuario.id), no se envía explícitamente
      // - datos_nuevos es un OBJETO (no array) → admin clasifica como cocteles_cantidad
      // - ant.cantidad y nue.cantidad son leídos por obtenerDetallesCambio en el admin
      await api.post("/api/solicitudes-cambio", {
        id_evento: eventoActual.id_evento,

        tipo_cambio: "cocteles",

        descripcion: `El cliente solicita ${cantidadAdicional
          } cóctel${cantidadAdicional !== 1 ? "es" : ""} adicional${cantidadAdicional !== 1 ? "es" : ""}${comentario ? `: ${comentario}` : "."
          }`,

        datos_anteriores: JSON.stringify({
          cantidad: `${cantidadActual} cócteles`,
        }),

        datos_nuevos: JSON.stringify({
          cantidad: `${cantidadSolicitada} cócteles`,
          cantidad_actual: cantidadActual,
          cantidad_solicitada: cantidadSolicitada,
          cocteles_solicitados: coctelesIndicados,
          comentario: comentario || null,
        }),
      });

      setMoreCoctelesModalOpen(false);

      // Actualizar estado local inmediatamente, el polling lo confirmará
      setRequestStatus("pending");

      addHistoryLog(
        "Solicitud de más cócteles",
        `Solicitados ${cantidadSolicitada} cócteles en total.`
      );

      showNotification(
        "Solicitud enviada. Tu asesor revisará la petición.",
        "success"
      );
    } catch (error) {
      console.error(
        "Error enviando solicitud de más cócteles:",
        error
      );
      showNotification(
        "No se pudo enviar la solicitud. Inténtalo nuevamente.",
        "error"
      );
    } finally {
      setLoadingSolicitudMas(false);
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
        onConfirmarEleccion={handleConfirmarEleccion}
        hasUnsavedChanges={hasUnsavedChanges}
        isConfirmingEleccion={isConfirmingEleccion}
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
              className={`btn-filter-trigger ${activeFiltersCount > 0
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
          SOLICITAR MÁS CÓCTELES
      ================================================= */}

      <div className="mas-cocteles-section">

        <div className="mas-cocteles-texto">
          <h3>¿Quieres más cócteles?</h3>
          <p>
            Tu paquete incluye una cantidad determinada de cócteles.
            Si deseas ampliar la cantidad para tu evento, puedes
            solicitar cócteles adicionales.
          </p>
        </div>

        <button
          type="button"
          className={`btn-solicitar-mas-cocteles${isMasCoctelesLocked || loadingSolicitudMas
            ? " bloqueado"
            : ""
            }`}
          disabled={
            isMasCoctelesLocked || loadingSolicitudMas
          }
          onClick={() =>
            setMoreCoctelesModalOpen(true)
          }
        >
          {isMasCoctelesLocked
            ? "Solicitud pendiente"
            : "Solicitar cócteles adicionales"}
        </button>
      </div>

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

      {/* ================================================
          MODAL: SOLICITAR MÁS CÓCTELES
      ================================================= */}

      <SolicitarMasCoctelesModal
        isOpen={moreCoctelesModalOpen}
        onClose={() =>
          setMoreCoctelesModalOpen(false)
        }
        onConfirm={handleSolicitarMasCocteles}
        loading={loadingSolicitudMas}
      />

    </div>

  );
}