import express from "express";
import {
    getTarifasPorPaquete,
    actualizarTarifas,
    crearTarifas
} from "../controllers/tarifas.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
// Corregido el nombre del archivo de middleware
import { verificarRol } from "../middlewares/rol.middleware.js";

const router = express.Router();

// Crear tarifas (Solo admin)
router.post(
    "/:id_paquete",
    verificarToken,
    verificarRol("admin"),
    crearTarifas
);

// Obtener tarifas por paquete (Protegido por token)
router.get(
    "/:id_paquete",
    verificarToken,
    getTarifasPorPaquete
);

// Actualizar tarifas por paquete (Solo admin)
router.put(
    "/:id_paquete",
    verificarToken,
    verificarRol("admin"),
    actualizarTarifas
);

export default router;
