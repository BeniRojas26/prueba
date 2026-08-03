import express from "express";

import { 
    getEncuestas,
    getEncuestaById,
    createEncuesta,
    updateEncuesta,
    deleteEncuesta
} from "../controllers/encuestas.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

// Obtener todas las encuestas
router.get(
    "/",
    verificarToken,
    verificarRol("admin"),
    getEncuestas
);
// Crear encuesta
router.post("/", verificarToken, verificarRol("admin"), createEncuesta);
// Obtener encuesta por ID
router.get("/:id", verificarToken, verificarRol("admin"), getEncuestaById);
// Actualizar encuesta
router.put("/:id", verificarToken, verificarRol("admin"), updateEncuesta);
// Eliminar encuesta
router.delete("/:id", verificarToken, verificarRol("admin"), deleteEncuesta);

export default router;