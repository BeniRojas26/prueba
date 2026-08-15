import express from "express";

import {
    getEncuestas,
    getEncuestasPublicas,
    getEncuestaById,
    createEncuesta,
    updateEncuesta,
    deleteEncuesta
} from "../controllers/encuestas.controller.js";
import { verificarToken } from "../middlewares/auth.middleware.js";
// Corregido el nombre del archivo de middleware
import { verificarRol } from "../middlewares/rol.middleware.js";

const router = express.Router();

// 1. Rutas específicas / estáticas primero
router.get("/publicas", getEncuestasPublicas);

// 2. Obtener todas las encuestas
router.get("/", getEncuestas);

// 3. Crear encuesta (Requiere autenticación)
router.post("/", verificarToken, createEncuesta);

// 4. Rutas con parámetros dinámicos (/:id) al final para evitar conflictos
router.get("/:id", verificarToken, verificarRol("admin"), getEncuestaById);
router.put("/:id", verificarToken, verificarRol("admin"), updateEncuesta);
router.delete("/:id", verificarToken, verificarRol("admin"), deleteEncuesta);

export default router;