import api from "../../../../api/axios";

export const fetchDashboardData = async (id_evento = null, id_cliente = null) => {
  const response = await api.get("/api/dashboard/cliente", {
    params: {
      ...(id_evento ? { id_evento } : {}),
      ...(id_cliente ? { id_cliente } : {}),
    },
  });
  return response.data;
};
