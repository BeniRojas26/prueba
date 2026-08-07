import { Router } from "express";
import { 
    getModalidades, 
    createModalidad, 
    updateModalidad, 
    deleteModalidad 
} from "../../controllers/landing/modalities.controller.js"; // Corregido el nombre del controlador
const router = Router();

// GET /api/landing/modalities
router.get("/", getModalidades);

// POST /api/landing/modalities
router.post("/", createModalidad);

// PUT /api/landing/modalities/:id
router.put("/:id", updateModalidad);

// DELETE /api/landing/modalities/:id
router.delete("/:id", deleteModalidad);

export default router;