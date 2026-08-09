import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:4000",
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    }
return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
    if (error.response && error.response.status === 401) {
      // Limpiamos credenciales
        localStorage.removeItem("token");
        localStorage.removeItem("usuario");

      // Solo redirigir al login si estás intentando entrar
      // a una sección protegida
        const currentPath = window.location.pathname;

    if (currentPath !== "/" && currentPath !== "/login") {
        window.location.href = `/login?from=${encodeURIComponent(
        currentPath
        )}`;
    }
    }
    return Promise.reject(error);
    }
);
export default api;