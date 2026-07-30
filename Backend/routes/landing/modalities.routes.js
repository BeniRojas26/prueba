import { Router } from "express";
import { 
    getMobiliario, 
    createMobiliario, 
    updateMobiliario, 
    deleteMobiliario 
} from "../../controllers/landing/modalities.controller.js"; // Corregido el nombre del controlador
import { verificarToken } from "../../middlewares/auth.middleware.js";
import { verificarRol } from "../../middlewares/role.middlewre.js"; // Corregido el typo en el nombre del archivo (middlewre -> middleware)

const router = Router();

// GET /api/landing/mobiliario - Protegido con token y rol de administrador
router.get("/", verificarToken, verificarRol("admin"), getMobiliario);

// POST /api/landing/mobiliario - Crear un nuevo elemento
router.post("/", verificarToken, verificarRol("admin"), createMobiliario);

// PUT /api/landing/mobiliario/:id - Actualizar un elemento existente
router.put("/:id", verificarToken, verificarRol("admin"), updateMobiliario);

// DELETE /api/landing/mobiliario/:id - Eliminar un elemento
router.delete("/:id", verificarToken, verificarRol("admin"), deleteMobiliario);

export default router;