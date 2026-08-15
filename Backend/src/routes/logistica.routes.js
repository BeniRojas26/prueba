import express from "express";
import { getLogisticaByEvento, saveLogistica } from "../controllers/logistica.controller.js";
import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

// Obtener la logística de un evento (requiere autenticación)
router.get("/:id_evento", verificarToken, getLogisticaByEvento);

// Guardar o actualizar la logística de un evento (restringido a administradores)
router.post("/:id_evento", verificarToken, verificarRol("admin"), saveLogistica);

export default router;