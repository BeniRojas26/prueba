import express from "express";

import {
    getPaquetes,
    getPaqueteById,
    createPaquete,
    updatePaquete,
    deletePaquete
} from "../controllers/paquetes.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewres.js";

const router = express.Router();

router.get("/", verificarToken, verificarRol("admin"), getPaquetes);

router.get("/:id", verificarToken, verificarRol("admin"), getPaqueteById);

router.post("/", verificarToken, verificarRol("admin"), createPaquete);

router.put("/:id", verificarToken, verificarRol("admin"), updatePaquete);

router.delete("/:id", verificarToken, verificarRol("admin"), deletePaquete);

export default router;