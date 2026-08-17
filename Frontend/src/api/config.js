// Único punto de configuración del frontend. Si frontend y API comparten
// dominio, déjalo vacío y todas las peticiones se harán de forma relativa.
// Si están en hosts distintos, define una sola vez VITE_API_URL.
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

export const API_URL = configuredApiUrl
  ? configuredApiUrl.replace(/\/+$/, "")
  : "";
  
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
