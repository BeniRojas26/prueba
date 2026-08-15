import express from "express";

import {
    crearSolicitudCambio,
    obtenerSolicitudesCambios,
    obtenerSolicitudesCambiosPorEvento,
    cambiarEstadoSolicitud
} from "../controllers/solicitudCambio.controller.js";
import { verificarToken } from "../middlewares/auth.middleware.js";
// Corregido el nombre del archivo de middleware
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

// Crear solicitud de cambio (Requiere autenticación)
router.post("/", verificarToken, crearSolicitudCambio);

// Obtener todas las solicitudes de cambio (Solo admin)
router.get("/", verificarToken, verificarRol("admin"), obtenerSolicitudesCambios);

// Obtener solicitudes de cambio por evento (Requiere autenticación)
router.get("/evento/:id_evento", verificarToken, obtenerSolicitudesCambiosPorEvento);

// Cambiar estado de una solicitud (Solo admin)
router.put("/:id/estado", verificarToken, verificarRol("admin"), cambiarEstadoSolicitud);

export default router;