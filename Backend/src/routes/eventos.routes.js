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
    getCoctelesByEvento,
    guardarCoctelesByEvento
} from "../controllers/eventos.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

// Obtener todos los eventos
router.get("/", verificarToken, verificarRol("admin"), getEventos);

router.get("/admin", verificarToken, verificarRol("admin"), getEventosAdmin);
router.get("/cliente/:id", verificarToken, verificarRol("admin"), getEventosByCliente);

// Obtener un evento por ID
router.get("/:id", verificarToken, verificarRol("admin"), getEventoById);

// Obtener los cocteles de un evento (protegido por token, validado en el controlador)
router.get("/:id/cocteles", verificarToken, getCoctelesByEvento);

// Confirmar la selección de cócteles directamente (cliente propietario del evento)
router.put("/:id/cocteles", verificarToken, guardarCoctelesByEvento);

// Crear un evento
router.post("/", verificarToken, verificarRol("admin"), createEvento);

// Habilitar encuesta del evento
router.put("/:id/encuesta/habilitar", verificarToken, verificarRol("admin"), habilitarEncuesta);

// Actualizar un evento
router.put("/:id", verificarToken, verificarRol("admin"), updateEvento);

// Eliminar un evento
router.delete("/:id", verificarToken, verificarRol("admin"), deleteEvento);

export default router;