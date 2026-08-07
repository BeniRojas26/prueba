import express from "express";

import {
    getCocteles,
    getCoctelesById,
    createCocteles,
    updateCocteles,
    deleteCocteles
} from "../controllers/cocteles.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";
import upload from "../middlewares/upload.middleware.js";


const router = express.Router();


// Obtener cocteles
router.get("/", getCocteles);

router.get("/:id", getCoctelesById);


// Crear coctel con imagen
router.post(
    "/",
    verificarToken,
    verificarRol("admin"),
    upload.single("imagen"),
    createCocteles
);


// Editar coctel
router.put(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    upload.single("imagen"),
    updateCocteles
);


// Eliminar coctel
router.delete(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    deleteCocteles
);


export default router;