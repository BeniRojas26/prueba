const configuredApiUrl = import.meta.env.VITE_API_URL;

if (!configuredApiUrl) {
  console.warn("VITE_API_URL no está definida; se usará Vercel como respaldo.");
}

export const API_URL = (configuredApiUrl || "https://barfest-gcwt.vercel.app")
  .replace(/\/+$/, "");

export const apiUrl = (route = "") =>
  `${API_URL}/${String(route).replace(/^\/+/, "")}`;

// Las imágenes antiguas usan rutas /uploads y las nuevas de Vercel Blob usan
// URLs completas. Centralizar esta conversión evita generar URLs inválidas como
// https://api.com/https://... cuando una imagen ya vive en Blob.
export const imageUrl = (value = "") => {
  if (!value) return "";
  if (/^(https?:)?\/\//i.test(value) || /^(data|blob):/i.test(value)) return value;
  return apiUrl(value);
};
