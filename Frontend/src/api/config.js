const configuredApiUrl = import.meta.env.VITE_API_URL;

if (!configuredApiUrl) {
  console.warn("VITE_API_URL no está definida; se usará Vercel como respaldo.");
}

export const API_URL = (configuredApiUrl || "https://barfest-gcwt.vercel.app")
  .replace(/\/+$/, "");

export const apiUrl = (route = "") =>
  `${API_URL}/${String(route).replace(/^\/+/, "")}`;
