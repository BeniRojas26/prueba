import express from "express";
import {
  getPaquetesNew,
  getCoctelesNew,
  crearEventoCompleto
} from "../controllers/eventos_new.controller.js";
import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

// Rutas de administración protegidas para la base de datos barfest_new
router.get("/paquetes", verificarToken, verificarRol("admin"), getPaquetesNew);
router.get("/cocteles", verificarToken, verificarRol("admin"), getCoctelesNew);
router.post("/crear", verificarToken, verificarRol("admin"), crearEventoCompleto);

export default router;
