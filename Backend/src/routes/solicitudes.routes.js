import express from "express";
import {
    getSolicitudes,
    getSolicitudesById,
    createSolicitud,
    updateSolicitud,
    deleteSolicitud,
    aprobarSolicitud,
    cambiarEstadoSolicitud
} from "../controllers/solicitudes.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();


// Rutas específicas primero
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


// Rutas generales después
router.get(
    "/",
    verificarToken,
    verificarRol("admin"),
    getSolicitudes
);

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


// Públicas
router.get("/:id", getSolicitudesById);
router.post("/", createSolicitud);


export default router;