import { API_URL } from "../../../../api/config";

export const fetchLogistica = async (id_evento) => {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("No se encontró ningún token. El usuario no está autenticado.");
  }

  const response = await fetch(`${API_URL}/api/logistica/${id_evento}`, {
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

export const submitLogistica = async (id_evento, data) => {
  const token = localStorage.getItem("token");
  if (!token) {
    throw new Error("No se encontró ningún token. El usuario no está autenticado.");
  }

  const response = await fetch(`${API_URL}/api/logistica/${id_evento}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.mensaje || `Error del servidor: ${response.status}`);
  }

  return await response.json();
};
