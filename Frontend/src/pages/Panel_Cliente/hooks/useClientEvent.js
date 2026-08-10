import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../../api/axios";

export function useClientEvent() {
  const { id_cliente: clientId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/api/dashboard/cliente", {
        params: clientId ? { id_cliente: clientId } : undefined,
      });
      setData(response.data);
    } catch (err) {
      setError(err.response?.data?.mensaje || "No se pudo cargar la información del evento.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const intervalId = window.setInterval(() => {
      load();
    }, 15000);

    return () => window.clearInterval(intervalId);
  }, [clientId]);

  return { data, loading, error, reload: load };
}
