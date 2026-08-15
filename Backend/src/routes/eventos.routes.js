import express from "express";

import {
    getEventos,
    getEventosAdmin,
    getEventosByCliente,
    getEventoById,
    getCoctelesByEvento,
    createEvento,
    habilitarEncuesta,
    updateEvento,
    guardarCoctelesByEvento,
} from "../controllers/eventos.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/rol.middleware.js";

const router = express.Router();

// Rutas estáticas
router.get("/", verificarToken, verificarRol("admin"), getEventos);
router.get("/admin", verificarToken, verificarRol("admin"), getEventosAdmin);
router.get("/cliente/:id", verificarToken, verificarRol("admin"), getEventosByCliente);

// Crear un evento
router.post("/", verificarToken, verificarRol("admin"), createEvento);

// Obtener un evento por ID
router.get("/:id", verificarToken, verificarRol("admin"), getEventoById);

// Obtener los cocteles de un evento
router.get("/:id/cocteles", verificarToken, getCoctelesByEvento);

// Guardar/actualizar los cocteles seleccionados
router.put("/:id/cocteles", verificarToken, guardarCoctelesByEvento);

// Habilitar encuesta
router.put(
    "/:id/encuesta/habilitar",
    verificarToken,
    verificarRol("admin"),
    habilitarEncuesta
);

// Actualizar un evento
router.put("/:id", verificarToken, verificarRol("admin"), updateEvento);

export default router;