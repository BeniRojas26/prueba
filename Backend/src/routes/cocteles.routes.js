import express from "express";

import {
    getCocteles,
    getCoctelesById,
    createCocteles,
    updateCocteles,
    deleteCocteles
} from "../controllers/cocteles.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
// Corregido el nombre del archivo de middleware
import { verificarRol } from "../middlewares/role.middlewre.js";
import upload from "../middlewares/upload.middleware.js";

const router = express.Router();

// Obtener cocteles (Público)
router.get("/", getCocteles);
router.get("/:id", getCoctelesById);

// Crear coctel con imagen (Protegido)
router.post(
    "/",
    verificarToken,
    verificarRol("admin"),
    upload.single("imagen"),
    createCocteles
);

// Editar coctel (Protegido)
router.put(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    upload.single("imagen"),
    updateCocteles
);

// Eliminar coctel (Protegido)
router.delete(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    deleteCocteles
);

export default router;