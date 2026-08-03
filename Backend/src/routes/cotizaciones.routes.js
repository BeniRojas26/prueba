import express from "express";

import {
    generarCotizacion
} from "../controllers/cotizacion.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

// Generar cotización desde una solicitud aprobada
router.post("/:id/generar", verificarToken, verificarRol("admin"), generarCotizacion);

export default router;