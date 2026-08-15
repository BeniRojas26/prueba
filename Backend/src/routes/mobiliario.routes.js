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
// Corregido el nombre del archivo de middleware
import { verificarRol } from "../middlewares/rol.middleware.js";

const router = express.Router();

// =====================================================
// CATÁLOGO Y CONSULTAS (Rutas estáticas y específicas primero)
// =====================================================

// Catálogo para clientes autenticados
router.get(
    "/catalogo",
    verificarToken,
    getMobiliario
);

// Obtener todo el mobiliario (Administrativo o general)
router.get(
    "/",
    getMobiliario
);

// Obtener un elemento de mobiliario por ID
router.get(
    "/:id",
    getMobiliarioById
);

// =====================================================
// GESTIÓN ADMIN (Crear, actualizar, eliminar)
// =====================================================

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