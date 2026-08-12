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

// ==============================
// MIDDLEWARES
// ==============================
app.use(cors());
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));
app.use(morgan("dev"));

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
import modalidadesRoutes from "./routes/modalidades.routes.js";
import logisticaRoutes from "./routes/logistica.routes.js";

// Corrige o añade estas líneas para que incluyan el prefijo /api:
app.use("/cotizador", cotizadorRoutes); // Mantenlo por compatibilidad si lo usas en otro lado
app.use("/api/cotizador", cotizadorRoutes); // <-- ¡ESTA ES LA CLAVE QUE FALTABA!

app.use("/api/ciudades", ciudadesRoutes);
app.use("/api/mobiliario", mobiliarioRoutes);
app.use("/api/modalidades", modalidadesRoutes);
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
import modaliRouter from "./routes/landing/modalities.routes.js";
import serviciosRoutes from "./routes/landing/servicios.routes.js";
import momentosRoutes from "./routes/landing/momentos.routes.js";
import clientesLandingRoutes from "./routes/landing/clientes.routes.js";
import contactoRoutes from "./routes/landing/contacto.routes.js";
import landingMobiliarioRoutes from "./routes/landing/mobiliario.routes.js";

app.use("/api/landing/hero", heroRoutes);
app.use("/api/landing/modalities", modaliRouter);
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

// ==============================
// SERVIDOR
// ==============================
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});