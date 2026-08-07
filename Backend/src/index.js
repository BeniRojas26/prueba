import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import morgan from "morgan";

import clientesRoute from "./routes/clientes.routes.js";
import authRoute from "./routes/auth.routes.js";
import solicitudesRoute from "./routes/solicitudes.routes.js";
import paquetesRoutes from "./routes/paquetes.routes.js";
import eventosRoutes from "./routes/eventos.routes.js";
import coctelesRouter from "./routes/cocteles.routes.js";
import heroRoutes from "./routes/landing/hero.routes.js";
import encuestasRoutes from "./routes/encuestas.routes.js";
import pagosRoutes from "./routes/pagos.routes.js";
import ciudadesRoutes from "./routes/ciudades.routes.js";
import mobiliarioRoutes from "./routes/mobiliario.routes.js";
import modalidadesRoutes from "./routes/modalidades.routes.js";
import cotizadorRoutes from "./routes/cotizador.routes.js";
import adminRoutes from "./routes/admin.routes.js";

import cotizacionesRoute from "./routes/cotizaciones.routes.js";
import cotizacionRoutes from "./routes/cotizacion.routes.js";

import modaliRouter from "./routes/landing/modalities.routes.js";
import serviciosRoutes from "./routes/landing/servicios.routes.js";
import momentosRoutes from "./routes/landing/momentos.routes.js";
import clientesRoutes from "./routes/landing/clientes.routes.js";
import contactoRoutes from "./routes/landing/contacto.routes.js";
import landingMobiliarioRoutes from "./routes/landing/mobiliario.routes.js";

import categoriaRoutes from "./routes/categorias.routes.js";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));
app.use(morgan("dev"));

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.use("/cotizaciones", cotizacionesRoute);

app.use("/api/landing/hero", heroRoutes);
app.use("/clientes", clientesRoute);
app.use("/auth", authRoute);
app.use("/solicitudes", solicitudesRoute);
app.use("/paquetes", paquetesRoutes);
app.use("/eventos", eventosRoutes);
app.use("/cocteles", coctelesRouter);
app.use("/api/encuestas", encuestasRoutes);
app.use("/pagos", pagosRoutes);
app.use("/api/ciudades", ciudadesRoutes);
app.use("/api/mobiliario", mobiliarioRoutes);
app.use("/api/modalidades", modalidadesRoutes);
app.use("/cotizador", cotizadorRoutes);
app.use("/categorias", categoriaRoutes);
app.use("/admin", adminRoutes);
app.use("/cotizaciones", cotizacionRoutes);

// --- RUTAS LANDING PAGE ---
app.use("/api/landing/modalities", modaliRouter); // Corregido para coincidir con la landing
app.use("/api/landing/mobiliario", landingMobiliarioRoutes);
app.use("/api/landing/servicios", serviciosRoutes);
app.use("/api/landing/momentos", momentosRoutes);
app.use("/api/landing/clientes", clientesRoutes);
app.use("/api/landing/contact", contactoRoutes);

app.get("/", (req, res) => {
    res.send("Backend de Barfest funcionando");
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});