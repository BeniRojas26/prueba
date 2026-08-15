import express from "express";

import {
    generarCotizacion,
    obtenerCotizaciones
} from "../controllers/cotizacion.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
// Corregido el nombre del archivo de middleware
import { verificarRol } from "../middlewares/rol.middleware.js";

const router = express.Router();

// Obtener todas las cotizaciones
router.get(
    "/",
    verificarToken,
    verificarRol("admin"),
    obtenerCotizaciones
);

// Generar cotización desde una solicitud aprobada
router.post(
    "/:id/generar",
    verificarToken,
    verificarRol("admin"),
    generarCotizacion
);

export default router;