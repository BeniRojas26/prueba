import express from "express";

import {
    crearSolicitudCambio,
    obtenerSolicitudesCambios,
    cambiarEstadoSolicitud
} from "../controllers/solicitudCambio.controller.js";


const router = express.Router();


router.post("/", crearSolicitudCambio);

router.get("/", obtenerSolicitudesCambios);

router.put("/:id/estado", cambiarEstadoSolicitud);


export default router;