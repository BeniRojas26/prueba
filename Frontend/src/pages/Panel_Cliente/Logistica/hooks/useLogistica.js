import { useState, useEffect, useCallback } from "react";
import { fetchLogistica, submitLogistica } from "../services/logisticaService";

export function useLogistica(id_evento) {
  const [logistica, setLogistica] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isEditable, setIsEditable] = useState(true);

  const loadLogistica = useCallback(async () => {
    if (!id_evento) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const res = await fetchLogistica(id_evento);
      setLogistica(res.logistica);
      setIsEditable(res.isEditable);
    } catch (err) {
      console.error("[useLogistica] Error loading logistics:", err);
      setError(err.message || "Error al cargar la información de logística.");
    } finally {
      setLoading(false);
    }
  }, [id_evento]);

  useEffect(() => {
    loadLogistica();
  }, [loadLogistica]);

  const save = async (data) => {
    if (!id_evento) return false;
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      await submitLogistica(id_evento, data);
      setSuccess("¡Información logística guardada correctamente!");
      
      // Recargar datos frescos
      const res = await fetchLogistica(id_evento);
      setLogistica(res.logistica);
      setIsEditable(res.isEditable);
      return true;
    } catch (err) {
      console.error("[useLogistica] Error saving logistics:", err);
      setError(err.message || "Error al guardar la información de logística.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    logistica,
    loading,
    saving,
    error,
    success,
    isEditable,
    reload: loadLogistica,
    save,
    setSuccess,
    setError
  };
}
