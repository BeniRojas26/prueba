export const fetchDashboardData = async (id_evento = null) => {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("No se encontró ningún token. El usuario no está autenticado.");
  }

  let url = "/api/dashboard/cliente";
  if (id_evento) {
    url += `?id_evento=${id_evento}`;
  }

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.mensaje || `Error del servidor: ${response.status}`);
  }

  return await response.json();
};
