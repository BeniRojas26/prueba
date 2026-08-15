import express from "express";

import {
    obtenerPaquetes,
    obtenerCiudades,
    obtenerModalidades,
    obtenerMobiliario,
    calcularCotizacion
} from "../controllers/cotizador.controller.js";
import { getCocteles } from "../controllers/cocteles.controller.js";

const router = express.Router();

// Endpoints públicos para alimentar el cotizador del cliente
router.get("/paquetes", obtenerPaquetes);
router.get("/ciudades", obtenerCiudades);
router.get("/modalidades", obtenerModalidades);
router.get("/mobiliario", obtenerMobiliario);
router.get("/cocteles", getCocteles);

// Endpoint para calcular la cotización en base a los parámetros seleccionados
router.post("/calcular", calcularCotizacion);

export default router;