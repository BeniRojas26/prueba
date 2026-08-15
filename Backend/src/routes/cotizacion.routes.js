import express from "express";

import {
    generarCotizacion
} from "../controllers/cotizacion.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
// Corregido el nombre del archivo de middleware
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

// Solo administrador puede generar cotizaciones oficiales
router.post(
    "/generar/:id",
    verificarToken,
    verificarRol("admin"),
    generarCotizacion
);

export default router;