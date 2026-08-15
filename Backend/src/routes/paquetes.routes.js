import express from "express";

import {
    getPaquetes,
    getPaqueteById,
    createPaquete,
    updatePaquete,
    deletePaquete,
    upload
} from "../controllers/paquetes.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
// Corregido el nombre del archivo de middleware
import { verificarRol } from "../middlewares/rol.middleware.js";

const router = express.Router();

// Obtener todos los paquetes (Público)
router.get("/", getPaquetes);

// Obtener paquete por ID (Protegido para admin)
router.get("/:id", verificarToken, verificarRol("admin"), getPaqueteById);

// Crear paquete con imagen (Protegido para admin)
router.post(
    "/",
    verificarToken,
    verificarRol("admin"),
    upload.single("imagen"),
    createPaquete
);

// Actualizar paquete con imagen (Protegido para admin)
router.put(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    upload.single("imagen"),
    updatePaquete
);

// Eliminar paquete (Protegido para admin)
router.delete("/:id", verificarToken, verificarRol("admin"), deletePaquete);

export default router;