import { useState, useEffect } from "react";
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

// IDs base del catálogo de paquetes. Se usan para relacionar los cócteles
// devueltos por la API con el paquete contratado por el cliente.
// IDs base del catálogo de paquetes. Se usan para relacionar los cócteles
// devueltos por la API con el paquete contratado por el cliente.
const PACKAGE_LIMITS = { basico: 4, medium: 4, premium: 4, diamante: 4 };
const normalizePackageName = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/^basica$/, "basico");

const normalizePackageIds = (value) => {
  if (Array.isArray(value)) return value.map(Number).filter(Number.isFinite);
  if (typeof value !== "string") return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed))
      return parsed.map(Number).filter(Number.isFinite);
  } catch {
    // The API can return GROUP_CONCAT values such as "1,2,3".
  }
  return value
    .split(",")
    .map((id) => Number(id.trim()))
    .filter(Number.isFinite);
};

export default function Cocteles({ evento }) {
  const { data: eventData } = useClientEvent();
  const eventoActual = evento || eventData?.eventoSeleccionado;
  const [cocteles, setCocteles] = useState([]);
  const [paquetesPorId, setPaquetesPorId] = useState({});
  const [paqueteActual, setPaqueteActual] = useState("");
  const [selectedList, setSelectedList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modales y Estados de UI
  const [flavorModalOpen, setFlavorModalOpen] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [premiumModalOpen, setPremiumModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [packageChangeModalOpen, setPackageChangeModalOpen] = useState(false);
  const [notification, setNotification] = useState(null);
  const [packageChangeRequested, setPackageChangeRequested] = useState(false);

  const [requestStatus, setRequestStatus] = useState("draft");
  const [activeFilters, setActiveFilters] = useState({
    tipo: "todos",
    bases: [],
    sabores: [],
  });
  const [activeCocktail, setActiveCocktail] = useState(null);
  const [activePremiumCocktail, setActivePremiumCocktail] = useState(null);
  const [historyLog, setHistoryLog] = useState([
    {
      timestamp: new Date().toLocaleTimeString(),
      title: "Inicio",
      desc: "Borrador iniciado",
    },
  ]);

  useEffect(() => {
    // Soportar múltiples nombres posibles que pueda traer el objeto evento
    const fetchData = async () => {
      try {
        setLoading(true);
        const [res, paquetesRes] = await Promise.all([
          fetch("http://localhost:4000/cotizador/cocteles"),
          fetch("http://localhost:4000/paquetes"),
        ]);

        if (!res.ok) {
          throw new Error(`Error HTTP: ${res.status}`);
        }

        const data = await res.json();
        setCocteles(Array.isArray(data) ? data : []);

        if (paquetesRes.ok) {
          const paquetes = await paquetesRes.json();
          const mapaActualizado = Array.isArray(paquetes)
            ? paquetes.reduce((mapa, paquete) => {
                mapa[paquete.id_paquete] = normalizePackageName(
                  paquete.nombre_paquete,
                );
                return mapa;
              }, {})
            : {};
          setPaquetesPorId((prev) => {
            const next = { ...prev, ...mapaActualizado };
            return Object.keys(next).every((key) => next[key] === prev[key]) &&
              Object.keys(prev).length === Object.keys(next).length
              ? prev
              : next;
          });
          const packageId =
            eventoActual?.id_paquete ||
            eventoActual?.paquete_id ||
            eventoActual?.paqueteId;
          const packageName =
            eventoActual?.paquete_nombre ||
            eventoActual?.nombre_paquete ||
            eventoActual?.paquete;
          setPaqueteActual(
            mapaActualizado[packageId] || normalizePackageName(packageName),
          );
        }
      } catch (error) {
        console.error("Error al cargar cócteles:", error);
        setCocteles([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [eventoActual]);

  const isIncludedInPackage = (cocktail, pkg) => {
    const pIds = normalizePackageIds(cocktail.paquetes_ids);
    return pIds.some(
      (id) =>
        normalizePackageName(paquetesPorId[id]) === normalizePackageName(pkg),
    );
  };

  const getMaxIncluidos = (pkg) => {
    return PACKAGE_LIMITS[normalizePackageName(pkg)] ?? 0;
  };

  const maxIncluidos = getMaxIncluidos(paqueteActual);
  const getPackageNames = (ids) => {
    const packageIds = normalizePackageIds(ids);
    return packageIds.map((id) => paquetesPorId[id]).filter(Boolean);
  };

  const coctelesIncluidos = cocteles
    .filter((c) => isIncludedInPackage(c, paqueteActual))
    .map((c) => ({ ...c, paquetesIncluidos: getPackageNames(c.paquetes_ids) }));

  const coctelesNoIncluidosFiltrados = cocteles
    .filter((c) => !isIncludedInPackage(c, paqueteActual))
    .filter((c) => {
      if (activeFilters.tipo === "conAlcohol" && !c.alcohol) {
        return false;
      }

      if (activeFilters.tipo === "sinAlcohol" && c.alcohol) {
        return false;
      }

      if (
        activeFilters.bases.length > 0 &&
        !activeFilters.bases.includes(c.baseAlcoholica)
      ) {
        return false;
      }

      if (activeFilters.sabores.length > 0) {
        const saboresCocktail = Array.isArray(c.sabores)
          ? c.sabores
          : typeof c.sabores === "string"
            ? c.sabores.split(",").map((s) => s.trim())
            : [];

        const tieneSabor = saboresCocktail.some((sabor) =>
          activeFilters.sabores.includes(sabor),
        );

        if (!tieneSabor) {
          return false;
        }
      }

      return true;
    })
    .map((c) => {
      let pIds = c.paquetes_ids || [];
      if (typeof pIds === "string") {
        try {
          pIds = JSON.parse(pIds);
        } catch {
          pIds = pIds.split(",");
        }
      }
      pIds = Array.isArray(pIds)
        ? pIds.map(Number).filter(Number.isFinite)
        : [];

      const primerId = pIds.length > 0 ? pIds[0] : null;
      const paqueteNombre =
        primerId && paquetesPorId[primerId]
          ? paquetesPorId[primerId]
          : "Especial";
      return {
        ...c,
        badgeText: `Incluido en ${paqueteNombre.charAt(0).toUpperCase() + paqueteNombre.slice(1)}`,
        paquetesIncluidos: getPackageNames(pIds),
      };
    });

  const availableBases = [
    "Tequila",
    "Ginebra",
    "Ron",
    "Mezcal",
    "Whisky",
    "Vodka",
  ];
  const availableFlavors = Array.from(
    new Set(
      cocteles.flatMap((c) => {
        if (Array.isArray(c.sabores)) {
          return c.sabores;
        }

        if (typeof c.sabores === "string") {
          return c.sabores
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        }

        return [];
      }),
    ),
  );

  const activeFiltersCount =
    (activeFilters.tipo !== "todos" ? 1 : 0) +
    activeFilters.bases.length +
    activeFilters.sabores.length;

  const totalAdicional = selectedList.reduce(
    (acc, item) =>
      item.approvalStatus !== "change_required"
        ? acc + item.precioAdicional
        : acc,
    0,
  );

  const showNotification = (msg, type = "info") => {
    setNotification({ text: msg, type });
    setTimeout(() => setNotification(null), 3500);
  };

  const addHistoryLog = (title, desc) => {
    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    setHistoryLog((prev) => [{ timestamp: time, title, desc }, ...prev]);
  };

  const isSelectionLocked =
    requestStatus === "pending" || requestStatus === "confirmed";

  const addOrReplaceCocktail = (newCocktail) => {
    const rejectedIdx = selectedList.findIndex(
      (c) => c.approvalStatus === "change_required",
    );
    if (rejectedIdx !== -1) {
      setSelectedList((prev) => {
        const copy = [...prev];
        copy[rejectedIdx] = { ...newCocktail, approvalStatus: "draft" };
        return copy;
      });
      showNotification(
        `"${newCocktail.nombre}" reemplazado correctamente.`,
        "success",
      );
    } else {
      if (selectedList.length >= maxIncluidos) {
        showNotification(
          `Solo puedes elegir ${maxIncluidos} cócteles. Elimina uno para seleccionar otro.`,
          "info",
        );
        return;
      }
      setSelectedList((prev) => [
        ...prev,
        { ...newCocktail, approvalStatus: "draft" },
      ]);
      showNotification(
        `"${newCocktail.nombre}" agregado correctamente.`,
        "success",
      );
    }
  };

  const handleSelectCocktail = (cocktail) => {
    if (isSelectionLocked) return;
    const isAlreadySelected = selectedList.some(
      (item) =>
        item.id === cocktail.id && item.approvalStatus !== "change_required",
    );
    if (isAlreadySelected) return;

    if (cocktail.requiereSabor) {
      setActiveCocktail(cocktail);
      setFlavorModalOpen(true);
    } else {
      addOrReplaceCocktail({ ...cocktail, emoji: "🍹" });
    }
  };

  const handleSelectOutOfPackage = (cocktail) => {
    if (isSelectionLocked) return;
    setActivePremiumCocktail(cocktail);
    setPremiumModalOpen(true);
  };

  const handleAddPremiumAdditional = (cocktail) => {
    setPremiumModalOpen(false);
    if (cocktail.requiereSabor) {
      setActiveCocktail({
        ...cocktail,
        esAdicional: true,
        precioAdicional: cocktail.precioAdicional,
      });
      setFlavorModalOpen(true);
    } else {
      addOrReplaceCocktail({
        ...cocktail,
        esAdicional: true,
        precioAdicional: cocktail.precioAdicional,
        emoji: "🍸",
      });
    }
    setActivePremiumCocktail(null);
  };

  const handleConfirmFlavor = (flavor) => {
    if (activeCocktail) {
      addOrReplaceCocktail({ ...activeCocktail, sabor: flavor, emoji: "🍹" });
      setActiveCocktail(null);
    }
  };

  const handleRemoveCocktail = (index) => {
    if (isSelectionLocked) return;
    setSelectedList((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSaveSelection = async () => {
    if (!eventoActual?.id_evento) {
      showNotification(
        "No se encontró el evento para enviar la selección.",
        "error",
      );
      return;
    }

    try {
      const datosNuevos = selectedList.map((cocktail) => ({
        id: cocktail.id,
        nombre: cocktail.nombre,
        sabor: cocktail.sabor || null,
        esAdicional: cocktail.esAdicional || false,
        precioAdicional: cocktail.precioAdicional || 0,
      }));

      await api.post("/solicitudes-cambio", {
        id_evento: eventoActual.id_evento,
        tipo_cambio: "cocteles",
        descripcion:
          "El cliente realizó una selección de cócteles para su evento.",
        datos_anteriores: JSON.stringify({}),
        datos_nuevos: JSON.stringify(datosNuevos),
      });

      setSelectedList((prev) =>
        prev.map((c) => ({
          ...c,
          approvalStatus: "pending",
        })),
      );

      setRequestStatus("pending");

      addHistoryLog(
        "Selección enviada",
        "Tu selección de cócteles fue enviada para revisión.",
      );

      showNotification("Tu selección fue enviada correctamente.", "success");
    } catch (error) {
      console.error("Error enviando selección:", error);

      showNotification(
        "No se pudo enviar la selección. Inténtalo nuevamente.",
        "error",
      );
    }
  };

  const handlePackageChangeRequest = async () => {
    if (!eventoActual?.id_evento) {
      showNotification(
        "No se encontró el evento para solicitar el cambio de paquete.",
        "error",
      );
      return;
    }
    try {
      await api.post("/solicitudes-cambio", {
        id_evento: eventoActual.id_evento,
        tipo_cambio: "paquete",
        descripcion: `Solicitud de cambio desde el paquete ${paqueteActual}.`,
        datos_anteriores: JSON.stringify({ paquete: paqueteActual }),
        datos_nuevos: JSON.stringify({}),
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

  const isDiamante = paqueteActual.toLowerCase() === "diamante";

  if (loading) {
    return (
      <div
        className="cocteles-container"
        style={{ textAlign: "center", padding: "60px" }}
      >
        Cargando catálogo...
      </div>
    );
  }

  if (!paqueteActual) {
    return (
      <div
        className="cocteles-container"
        style={{ textAlign: "center", padding: "60px" }}
      >
        No se encontró el paquete contratado para este evento.
      </div>
    );
  }

  return (
    <div className="cocteles-container">
      {notification && (
        <div className={`toast-notification toast-${notification.type}`}>
          <span>{notification.text}</span>
        </div>
      )}

      <HeaderSection />

      {requestStatus !== "draft" && (
        <RequestStatusCard
          status={requestStatus}
          approvedCount={
            selectedList.filter((c) => c.approvalStatus === "approved").length
          }
          totalCount={selectedList.length}
          onOpenHistory={() => setHistoryModalOpen(true)}
        />
      )}

      <SelectedCounter
        selectedList={selectedList}
        maxIncluidos={maxIncluidos}
        onRemove={handleRemoveCocktail}
        requestStatus={requestStatus}
      />

      {requestStatus === "draft" && (
        <div
          className="filter-actions-row"
          style={{ justifyContent: "flex-end" }}
        >
          <button
            className="btn-filter-trigger active"
            disabled={selectedList.length === 0}
            onClick={() => setConfirmModalOpen(true)}
          >
            Enviar selección
          </button>
        </div>
      )}

      <div className="catalogo-section">
        <h2 className="catalogo-title">
          Incluidos en tu paquete {paqueteActual.toUpperCase()}
        </h2>
        <p className="catalogo-subtitle">
          Elige los cócteles incluidos en tu paquete contratado.
        </p>
        <IncludedCarousel
          coctelesList={coctelesIncluidos}
          onSelectCocktail={handleSelectCocktail}
          selectedList={selectedList}
        />
      </div>

      <div className="catalogo-section" style={{ marginTop: "24px" }}>
        <h2 className="catalogo-title">¿Buscas más opciones?</h2>
        <p className="catalogo-subtitle">
          Explora nuestra selección completa de cócteles
        </p>

        {!isDiamante && (
          <div className="filter-actions-row">
            <button
              className={`btn-filter-trigger ${activeFiltersCount > 0 ? "active" : ""}`}
              onClick={() => setFilterModalOpen(true)}
            >
              <Filter size={14} />
              <span>
                Filtros{" "}
                {activeFiltersCount > 0 ? `(${activeFiltersCount})` : ""}
              </span>
            </button>
          </div>
        )}

        {isDiamante ? (
          <EmptyPremiumMessage />
        ) : (
          <IncludedCarousel
            coctelesList={coctelesNoIncluidosFiltrados}
            onSelectCocktail={handleSelectOutOfPackage}
            selectedList={selectedList}
            isOutOfPackage={true}
          />
        )}
      </div>

      <AdditionalSummary
        selectedList={selectedList}
        totalAdicional={totalAdicional}
        requestStatus={requestStatus}
      />

      <FlavorModal
        isOpen={flavorModalOpen}
        onClose={() => {
          setFlavorModalOpen(false);
          setActiveCocktail(null);
        }}
        onConfirm={handleConfirmFlavor}
        cocktail={activeCocktail}
      />

      <FilterModal
        isOpen={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        onApply={(filters) => setActiveFilters(filters)}
        onClear={() =>
          setActiveFilters({ tipo: "todos", bases: [], sabores: [] })
        }
        currentFilters={activeFilters}
        availableBases={availableBases}
        availableFlavors={availableFlavors}
      />

      <PremiumModal
        isOpen={premiumModalOpen}
        onClose={() => {
          setPremiumModalOpen(false);
          setActivePremiumCocktail(null);
        }}
        cocktail={activePremiumCocktail}
        isLimitReached={selectedList.length >= maxIncluidos}
        packageChangeRequested={packageChangeRequested}
        onUpgradePackage={() => {
          setPremiumModalOpen(false);
          setPackageChangeModalOpen(true);
        }}
        onAddAdditional={() =>
          handleAddPremiumAdditional(activePremiumCocktail)
        }
      />

      <ConfirmSaveModal
        isOpen={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        onConfirm={() => {
          setConfirmModalOpen(false);
          handleSaveSelection();
        }}
        totalCount={selectedList.length}
        additionalCount={selectedList.filter((item) => item.esAdicional).length}
        totalAdicional={totalAdicional}
      />

      <HistoryModal
        isOpen={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
        historyLog={historyLog}
      />

      <PackageChangeModal
        isOpen={packageChangeModalOpen}
        onClose={() => setPackageChangeModalOpen(false)}
        onConfirm={handlePackageChangeRequest}
      />
    </div>
  );
}
