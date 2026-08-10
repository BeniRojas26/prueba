import { useState, useEffect, useCallback } from "react";
import { fetchDashboardData } from "../services/dashboardService";

export function useDashboard(initialEventId = null, clientId = null) {
  const [selectedEventId, setSelectedEventId] = useState(initialEventId);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchDashboardData(selectedEventId, clientId);
      setData(res);
    } catch (err) {
      console.error("[useDashboard] Error loading dashboard data:", err);
      setError(err.message || "No se pudo obtener la información del servidor.");
    } finally {
      setLoading(false);
    }
  }, [selectedEventId, clientId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Si el backend devuelve un evento seleccionado por defecto, sincronizar el ID en el estado local
  useEffect(() => {
    if (data?.eventoSeleccionado?.id_evento && selectedEventId === null) {
      setSelectedEventId(data.eventoSeleccionado.id_evento);
    }
  }, [data, selectedEventId]);

  return {
    data,
    loading,
    error,
    selectedEventId,
    selectEvent: setSelectedEventId,
    refresh: loadData
  };
}
