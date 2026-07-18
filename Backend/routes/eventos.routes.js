import express from "express";

import {
    getEventos,
    getEventoById,
    createEvento,
    updateEvento,
    deleteEvento
} from "../controllers/eventos.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewres.js";

const router = express.Router();

// Obtener todos los eventos
router.get("/", verificarToken, verificarRol("admin"), getEventos);

// Obtener un evento por ID
router.get("/:id", verificarToken, verificarRol("admin"), getEventoById);

// Crear un evento
router.post("/", verificarToken, verificarRol("admin"), createEvento);

// Actualizar un evento
router.put("/:id", verificarToken, verificarRol("admin"), updateEvento);

// Eliminar un evento
router.delete("/:id", verificarToken, verificarRol("admin"), deleteEvento);

export default router;