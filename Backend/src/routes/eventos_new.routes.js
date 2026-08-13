import express from "express";
import {
  getPaquetesNew,
  getCoctelesNew,
  crearEventoCompleto,
  getEventoDetalleNew,
  actualizarEventoNew
} from "../controllers/eventos_new.controller.js";
import { getModalidades } from "../controllers/modalidades.controller.js";
import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

// Rutas de administración protegidas para la base de datos barfest_new
router.get("/paquetes", verificarToken, verificarRol("admin"), getPaquetesNew);
router.get("/cocteles", verificarToken, verificarRol("admin"), getCoctelesNew);
router.get("/modalidades", verificarToken, verificarRol("admin"), getModalidades);
router.post("/crear", verificarToken, verificarRol("admin"), crearEventoCompleto);
router.get("/detalle/:id", verificarToken, verificarRol("admin"), getEventoDetalleNew);
router.put("/actualizar/:id", verificarToken, verificarRol("admin"), actualizarEventoNew);

export default router;
