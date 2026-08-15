import express from "express";

import {
    getEventos,
    getEventoById,
    createEvento,
    updateEvento,
    deleteEvento,
    getEventosAdmin,
    getEventosByCliente,
    habilitarEncuesta,
    getCoctelesByEvento
} from "../controllers/eventos.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
// Corregido el nombre del archivo de middleware
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

// 1. Rutas estáticas específicas primero
router.get("/", verificarToken, verificarRol("admin"), getEventos);
router.get("/admin", verificarToken, verificarRol("admin"), getEventosAdmin);

// 2. Rutas con prefijos específicos antes del parámetro dinámico simple (/:id)
router.get("/cliente/:id", verificarToken, verificarRol("admin"), getEventosByCliente);

// 3. Crear un evento (Ruta estática POST)
router.post("/", verificarToken, verificarRol("admin"), createEvento);

// 4. Rutas con parámetros dinámicos y subrecursos (/:id / :id/...)
router.get("/:id/cocteles", verificarToken, getCoctelesByEvento);
router.put("/:id/encuesta/habilitar", verificarToken, verificarRol("admin"), habilitarEncuesta);
router.get("/:id", verificarToken, verificarRol("admin"), getEventoById);
router.put("/:id", verificarToken, verificarRol("admin"), updateEvento);
router.delete("/:id", verificarToken, verificarRol("admin"), deleteEvento);

export default router;