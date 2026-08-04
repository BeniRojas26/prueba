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
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

router.get("/", getPaquetes);

router.get("/:id", verificarToken, verificarRol("admin"), getPaqueteById);

router.post(
    "/",
    verificarToken,
    verificarRol("admin"),
    upload.single("imagen"),
    createPaquete
);

router.put(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    upload.single("imagen"),
    updatePaquete
);

router.delete("/:id", verificarToken, verificarRol("admin"), deletePaquete);

export default router;