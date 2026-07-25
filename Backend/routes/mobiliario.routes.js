import express from "express";

import {
    getMobiliario,
    getMobiliarioById,
    createMobiliario,
    updateMobiliario,
    deleteMobiliario
} from "../controllers/mobiliario.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();


// Obtener todo el mobiliario
router.get("/", verificarToken, verificarRol("admin"), getMobiliario);


// Obtener mobiliario por ID
router.get("/:id", verificarToken, verificarRol("admin"), getMobiliarioById);


// Crear mobiliario
router.post("/", verificarToken, verificarRol("admin"), createMobiliario);


// Actualizar mobiliario
router.put("/:id", verificarToken, verificarRol("admin"), updateMobiliario);


// Eliminar mobiliario
router.delete("/:id", verificarToken, verificarRol("admin"), deleteMobiliario);


export default router;