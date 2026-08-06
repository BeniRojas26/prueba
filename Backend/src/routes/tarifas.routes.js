import express from "express";
import {
    getTarifasPorPaquete,
    actualizarTarifas,
    crearTarifas
} from "../controllers/tarifas.controller.js";

const router = express.Router();
router.post("/", crearTarifas);
router.get("/:id_paquete", getTarifasPorPaquete);

router.put("/:id_paquete", actualizarTarifas);

export default router;