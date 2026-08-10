import express from "express";

import {
    crearSolicitudCambio,
    obtenerSolicitudesCambios,
    obtenerSolicitudesCambiosPorEvento,
    cambiarEstadoSolicitud
} from "../controllers/solicitudCambio.controller.js";
import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";


const router = express.Router();


router.post("/", verificarToken, crearSolicitudCambio);

router.get("/", verificarToken, verificarRol("admin"), obtenerSolicitudesCambios);

router.get("/evento/:id_evento", verificarToken, obtenerSolicitudesCambiosPorEvento);

router.put("/:id/estado", verificarToken, verificarRol("admin"), cambiarEstadoSolicitud);


export default router;
