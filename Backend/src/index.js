import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import morgan from "morgan";

import clientesRoute from "../routes/clientes.routes.js";
import authRoute from "../routes/auth.routes.js";
import solicitudesRoute from "../routes/solicitudes.routes.js";
import paquetesRoutes from "../routes/paquetes.routes.js";
import eventosRoutes from "../routes/eventos.routes.js";
import solicitudesRoute from "../routes/solicitudes.routes.js"
import coctelesRouter from "../routes/cocteles.routes.js"


const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

//Rutas
app.use("/clientes", clientesRoute);
app.use("/auth", authRoute);
app.use("/solicitudes", solicitudesRoute);
app.use("/paquetes", paquetesRoutes);
app.use("/eventos", eventosRoutes);
app.use("/solicitud", solicitudesRoute);
app.use("/cocteles", coctelesRouter);


// Ruta base
app.get("/", (req, res) => {
    res.send("Backend de barfest funcionando");
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
