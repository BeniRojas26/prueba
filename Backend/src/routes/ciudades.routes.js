import express from "express";

import {
    getCiudades,
    getCiudadById,
    createCiudad,
    updateCiudad,
    deleteCiudad
} from "../controllers/ciudades.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
// Corregido el nombre del archivo de middleware según tus otros módulos
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

// Obtener todas las ciudades (Público)
router.get("/", getCiudades);

// Obtener una ciudad por ID
router.get("/:id", verificarToken, verificarRol("admin"), getCiudadById);

// Crear una ciudad
router.post("/", verificarToken, verificarRol("admin"), createCiudad);

// Actualizar una ciudad
router.put("/:id", verificarToken, verificarRol("admin"), updateCiudad);

// Eliminar una ciudad
router.delete("/:id", verificarToken, verificarRol("admin"), deleteCiudad);

export default router;