import express from "express";
import {
    getSolicitudes,
    getSolicitudesById,
    createSolicitud,
    updateSolicitud,
    deleteSolicitud,
    aprobarSolicitud,
    cambiarEstadoSolicitud,
    asignarSolicitud
} from "../controllers/solicitudes.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

// 1. Rutas con sufijos específicos y protegidas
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

// 2. Rutas generales protegidas de colección y modificación directa
router.get(
    "/",
    verificarToken,
    verificarRol("admin"),
    getSolicitudes
);

router.post("/", createSolicitud);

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

// 3. Ruta dinámica por ID al final para evitar que capture los sufijos de arriba
router.get("/:id", getSolicitudesById);

export default router;