import { Router } from "express";
import { 
    getMobiliario, 
    createMobiliario, 
    updateMobiliario, 
    deleteMobiliario 
} from "../../controllers/landing/modalities.controller.js"; // Corregido el nombre del controlador
const router = Router();

// GET /api/landing/mobiliario
router.get("/", getMobiliario);

// POST /api/landing/mobiliario
router.post("/", createMobiliario);

// PUT /api/landing/mobiliario/:id
router.put("/:id", updateMobiliario);

// DELETE /api/landing/mobiliario/:id
router.delete("/:id", deleteMobiliario);

export default router;