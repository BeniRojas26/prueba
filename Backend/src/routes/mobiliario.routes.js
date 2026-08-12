import express from "express";
import upload from "../middlewares/upload.middleware.js";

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

// =====================================================
// CATÁLOGO PARA CLIENTES
// =====================================================

router.get(
    "/catalogo",
    verificarToken,
    getMobiliario
);

// =====================================================
// ADMIN
// =====================================================

// Obtener todo el mobiliario
router.get(
    "/",
    getMobiliario
);

// Crear mobiliario
router.post(
    "/",
    verificarToken,
    verificarRol("admin"),
    upload.single("imagen"),
    createMobiliario
);

// Actualizar mobiliario con imagen
router.put(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    upload.single("imagen"),
    updateMobiliario
);

// Eliminar mobiliario
router.delete(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    deleteMobiliario
);

export default router;