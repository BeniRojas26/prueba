import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

import express from "express";
import cors from "cors";
import morgan from "morgan";

// ==============================
// CONFIGURACIÓN
// ==============================
const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Algunas imágenes antiguas quedaron guardadas en la base de datos apuntando a
// localhost. En producción esa dirección pertenece al navegador del visitante,
// no al servidor, y el navegador además bloquea la petición por mixed content.
// Normalizamos esas URLs al host que atendió la petición antes de devolver JSON.
const legacyUploadUrl = /https?:\/\/localhost(?::4000)?\/uploads\//gi;

const getPublicBaseUrl = (req) => {
  // El frontend y el backend viven en proyectos Vercel distintos. Las rutas
  // de /uploads siempre deben apuntar al backend, no al sitio React.
  if (process.env.PUBLIC_API_URL) {
    return process.env.PUBLIC_API_URL.replace(/\/+$/, "");
  }

  if (process.env.VERCEL) {
    return "http//https://barfest-gcwt.vercel.app";
  }

  // Vercel puede enviar encabezados proxy separados por comas. Tomamos solo
  // el primer valor para no generar hosts inválidos (ERR_NAME_NOT_RESOLVED).
  const host = (req.get("host") || req.get("x-forwarded-host") || "")
    .split(",")[0]
    .trim();
  const protocol = (req.get("x-forwarded-proto") || req.protocol || "https")
    .split(",")[0]
    .trim();

  return host ? `${protocol}://${host}` : "";
};

const normalizeLegacyUploadUrls = (value, publicBaseUrl) => {
  if (typeof value === "string") {
    // Las URLs blob solo existen durante la sesión local en la que se crearon.
    // Si se guardaron en la BD, ningún visitante puede cargarlas.
    if (/^blob:/i.test(value)) {
      return "";
    }

    // Una imagen base64 truncada (por ejemplo, por el límite de una columna)
    // tampoco es una URL válida y provoca ERR_INVALID_URL en el navegador.
    if (
      /^data:image\//i.test(value) &&
      !/^data:image\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/]+={0,2}$/i.test(value)
    ) {
      return "";
    }

    if (!publicBaseUrl) return value;

    if (/^\/uploads\//i.test(value)) {
      return `${publicBaseUrl}${value}`;
    }

    return value.replace(legacyUploadUrl, `${publicBaseUrl}/uploads/`);
  }

  if (Array.isArray(value)) {
    return value.map((item) => normalizeLegacyUploadUrls(item, publicBaseUrl));
  }

  // Mantener intactos Date, Buffer y otros valores no planos para que
  // Express conserve su serialización JSON normal (por ejemplo, fechas).
  if (
    value &&
    typeof value === "object" &&
    Object.getPrototypeOf(value) === Object.prototype
  ) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        normalizeLegacyUploadUrls(item, publicBaseUrl),
      ])
    );
  }

  return value;
};

// ==============================
// MIDDLEWARES
// ==============================
app.use(cors());
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));
app.use(morgan("dev"));

app.use((req, res, next) => {
  const sendJson = res.json.bind(res);

  res.json = (body) =>
    sendJson(normalizeLegacyUploadUrls(body, getPublicBaseUrl(req)));

  next();
});

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// ==============================
// AUTENTICACIÓN Y USUARIOS
// ==============================
import authRoute from "./routes/auth.routes.js";
import clientesRoute from "./routes/clientes.routes.js";
import adminRoutes from "./routes/admin.routes.js";

app.use("/auth", authRoute);
app.use("/clientes", clientesRoute);
app.use("/admin", adminRoutes);

// ==============================
// SOLICITUDES Y CAMBIOS
// ==============================
import solicitudesRoute from "./routes/solicitudes.routes.js";
import solicitudCambioRoute from "./routes/solicitudCambio.routes.js";

app.use("/solicitudes", solicitudesRoute);
app.use("/solicitudes-cambio", solicitudCambioRoute);
app.use("/api/solicitudes-cambio", solicitudCambioRoute);

// ==============================
// EVENTOS
// ==============================
import eventosRoutes from "./routes/eventos.routes.js";

app.use("/eventos", eventosRoutes);
app.use("/api/eventos", eventosRoutes);

// ==============================
// COTIZACIONES
// ==============================
import cotizacionesRoute from "./routes/cotizaciones.routes.js";
import cotizacionRoutes from "./routes/cotizacion.routes.js";

app.use("/cotizaciones", cotizacionesRoute);
app.use("/cotizacion", cotizacionRoutes);

// ==============================
// CATÁLOGOS GENERALES
// ==============================
import paquetesRoutes from "./routes/paquetes.routes.js";
import tarifasRoutes from "./routes/tarifas.routes.js";
import coctelesRouter from "./routes/cocteles.routes.js";
import categoriaRoutes from "./routes/categorias.routes.js";
import pagosRoutes from "./routes/pagos.routes.js";

app.use("/paquetes", paquetesRoutes);
app.use("/api/cocteles", coctelesRouter);
app.use("/tarifas", tarifasRoutes);
app.use("/cocteles", coctelesRouter);
app.use("/categorias", categoriaRoutes);
app.use("/pagos", pagosRoutes);

// ==============================
// COTIZADOR Y CATÁLOGOS API
// ==============================
import cotizadorRoutes from "./routes/cotizador.routes.js";
import ciudadesRoutes from "./routes/ciudades.routes.js";
import mobiliarioRoutes from "./routes/mobiliario.routes.js";
import logisticaRoutes from "./routes/logistica.routes.js";

app.use("/cotizador", cotizadorRoutes);
app.use("/api/cotizador", cotizadorRoutes);

app.use("/api/ciudades", ciudadesRoutes);
app.use("/api/mobiliario", mobiliarioRoutes);
app.use("/api/logistica", logisticaRoutes);

// ==============================
// EVENTOS NUEVOS (BARFEST_NEW)
// ==============================
import eventosNewRoutes from "./routes/eventos_new.routes.js";
app.use("/api/eventos-new", eventosNewRoutes);

// ==============================
// DASHBOARD
// ==============================
import dashboardRoutes from "./routes/dashboard.routes.js";
app.use("/dashboard", dashboardRoutes);
app.use("/api/dashboard", dashboardRoutes);

// ==============================
// LANDING PAGE
// ==============================
import heroRoutes from "./routes/landing/hero.routes.js";
import landingModalidadesRoutes from "./routes/modalidades.routes.js";
import serviciosRoutes from "./routes/landing/servicios.routes.js";
import momentosRoutes from "./routes/landing/momentos.routes.js";
import clientesLandingRoutes from "./routes/landing/clientes.routes.js";
import contactoRoutes from "./routes/landing/contacto.routes.js";
import landingMobiliarioRoutes from "./routes/landing/mobiliario.routes.js";

app.use("/api/landing/hero", heroRoutes);
app.use("/api/landing/modalities", landingModalidadesRoutes);
app.use("/api/landing/mobiliario", landingMobiliarioRoutes);
app.use("/api/landing/servicios", serviciosRoutes);
app.use("/api/landing/momentos", momentosRoutes);
app.use("/api/landing/clientes", clientesLandingRoutes);
app.use("/api/landing/contact", contactoRoutes);

// ==============================
// ENCUESTAS
// ==============================
import encuestasRoutes from "./routes/encuestas.routes.js";
app.use("/api/encuestas", encuestasRoutes);

// ==============================
// RUTA PRINCIPAL
// ==============================
app.get("/", (req, res) => {
    res.send("Backend de Barfest funcionando");
});

app.use((error, req, res, next) => {
  if (!error) return next();
  const isTooLarge = error.code === "LIMIT_FILE_SIZE";
  return res.status(isTooLarge ? 413 : 400).json({
    mensaje: isTooLarge
      ? "La imagen no puede superar 4 MB."
      : error.message || "No se pudo procesar la imagen.",
  });
});

export default app;
