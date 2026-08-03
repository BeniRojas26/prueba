import express from "express";
import {
    getSolicitudes,
    getSolicitudesById,
    createSolicitud,
    updateSolicitud,
    deleteSolicitud,
    aprobarSolicitud
} from "../controllers/solicitudes.controller.js";
import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

// Rutas protegidas para administradores
router.get("/", verificarToken, verificarRol("admin"), getSolicitudes);
router.put("/:id", verificarToken, verificarRol("admin"), updateSolicitud);
router.delete("/:id", verificarToken, verificarRol("admin"), deleteSolicitud);
router.put("/:id/aprobar", verificarToken, verificarRol("admin"), aprobarSolicitud);

// Rutas abiertas o específicas
router.get("/:id", getSolicitudesById);
router.post("/", createSolicitud);

export default router;