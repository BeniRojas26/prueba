import express from "express";

import {
    getModalidades,
    getModalidadById,
    createModalidad,
    updateModalidad,
    deleteModalidad
} from "../controllers/modalidades.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();


// Obtener todas las modalidades
router.get("/", verificarToken, verificarRol("admin"), getModalidades);


// Obtener modalidad por ID
router.get("/:id", verificarToken, verificarRol("admin"), getModalidadById);


// Crear modalidad
router.post("/", verificarToken, verificarRol("admin"), createModalidad);


// Actualizar modalidad
router.put("/:id", verificarToken, verificarRol("admin"), updateModalidad);


// Eliminar modalidad
router.delete("/:id", verificarToken, verificarRol("admin"), deleteModalidad);


export default router;