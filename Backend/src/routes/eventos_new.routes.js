import express from "express";

import {
  getPaquetesNew,
  getCoctelesNew,
  buscarClienteNew,
  crearEventoCompleto,
  getEventosNew,
  getEventoDetalleNew,
  getEventoPorClienteNew,
  actualizarEventoNew
} from "../controllers/eventos_new.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

/* =========================================================
   OBTENER TODOS LOS EVENTOS
========================================================= */

router.get(
  "/",
  verificarToken,
  verificarRol("admin"),
  getEventosNew
);


router.get(
  "/cliente/:id_cliente",
  getEventoPorClienteNew
);

/* =========================================================
   OBTENER PAQUETES
========================================================= */

router.get(
  "/paquetes",
  verificarToken,
  verificarRol("admin"),
  getPaquetesNew
);


/* =========================================================
   OBTENER CÓCTELES
========================================================= */

router.get(
  "/cocteles",
  verificarToken,
  verificarRol("admin"),
  getCoctelesNew
);


/* =========================================================
   BUSCAR CLIENTE
========================================================= */

router.get(
  "/buscar-cliente",
  verificarToken,
  verificarRol("admin"),
  buscarClienteNew
);


/* =========================================================
   CREAR EVENTO COMPLETO
========================================================= */

router.post(
  "/crear",
  verificarToken,
  verificarRol("admin"),
  crearEventoCompleto
);


/* =========================================================
   OBTENER DETALLE DE EVENTO
========================================================= */

router.get(
  "/detalle/:id",
  verificarToken,
  verificarRol("admin"),
  getEventoDetalleNew
);


/* =========================================================
   ACTUALIZAR EVENTO
========================================================= */

router.put(
  "/actualizar/:id",
  verificarToken,
  verificarRol("admin"),
  actualizarEventoNew
);


export default router;  