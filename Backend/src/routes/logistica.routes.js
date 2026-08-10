import express from "express";
import { getLogisticaByEvento, saveLogistica } from "../controllers/logistica.controller.js";
import { verificarToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/:id_evento", verificarToken, getLogisticaByEvento);
router.post("/:id_evento", verificarToken, saveLogistica);

export default router;
