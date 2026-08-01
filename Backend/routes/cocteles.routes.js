import express from "express";
import {
    getCocteles,
    getCoctelesById,
    createCocteles,
    updateCocteles,
    deleteCocteles
} from "../controllers/cocteles.controller.js"

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

router.get("/", getCocteles),
router.get("/:id", getCoctelesById),
router.post("/", verificarRol("admin"), verificarToken, createCocteles),
router.put("/:id", verificarRol("admin"), verificarToken, updateCocteles),
router.delete("/:id", verificarRol("admin"), verificarToken, deleteCocteles)

export default router;