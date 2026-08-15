import express from "express";
import {
    getSolicitudes,
    getSolicitudesById,
    createSolicitud,
    updateSolicitud,
    deleteSolicitud,
    aprobarSolicitud,
    cambiarEstadoSolicitud,
    asignarSolicitud,
    getSolicitudParaEvento
} from "../controllers/solicitudes.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
// Corregido el nombre del archivo de middleware
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

// =====================================================
// 1. RUTAS ESTÁTICAS Y DE COLECCIÓN
// =====================================================

// Obtener todas las solicitudes (Solo admin)
router.get(
    "/",
    verificarToken,
    verificarRol("admin"),
    getSolicitudes
);

// Crear una solicitud (Público o cliente según lógica de negocio)
router.post("/", createSolicitud);

// =====================================================
// 2. RUTAS CON SUBRECURSOS Y SUFIJOS ESPECÍFICOS (DEBEN IR ANTES DE /:id)
// =====================================================

router.put(
    "/:id/aprobar",
    verificarToken,
    verificarRol("admin"),
    aprobarSolicitud
);

router.put(
    "/:id/estado",
    verificarToken,
    verificarRol("admin"),
    cambiarEstadoSolicitud
);

router.put(
    "/:id/asignar",
    verificarToken,
    verificarRol("admin"),
    asignarSolicitud
);

router.get(
    "/:id/para-evento",
    verificarToken,
    verificarRol("admin"),
    getSolicitudParaEvento
);

// =====================================================
// 3. RUTAS DINÁMICAS GENERALES POR ID (AL FINAL)
// =====================================================

router.get("/:id", getSolicitudesById);

router.put(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    updateSolicitud
);

router.delete(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    deleteSolicitud
);

export default router;