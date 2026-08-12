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
import upload from "../middlewares/upload.middleware.js";

const router = express.Router();

// 1. GET PÚBLICO (Sin token ni rol, para que la Landing Page pueda cargar las modalidades)
router.get("/", getModalidades);

// 2. GET POR ID (Protegido para admin)
router.get(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    getModalidadById
);

// 3. POST /modalities (Protegido para admin con subida de imagen)
router.post(
    "/",
    verificarToken,
    verificarRol("admin"),
    upload.single("imagen"),
    createModalidad
);

// 4. PUT /modalities/:id (Protegido para admin con subida de imagen)
router.put(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    upload.single("imagen"),
    updateModalidad
);

// 5. DELETE /modalities/:id (Protegido para admin)
router.delete(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    deleteModalidad
);

export default router;