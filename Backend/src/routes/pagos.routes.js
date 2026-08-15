import express from "express";

import {
    getPagos,
    getPagoById,
    getPagosByEvento,
    getPagosByCliente,
    createPago,
    updatePago,
    deletePago
} from "../controllers/pagos.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
// Corregido el nombre del archivo de middleware
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

// Obtener todos
router.get(
    "/",
    verificarToken,
    verificarRol("admin"),
    getPagos
);

// Obtener pagos de un evento
router.get(
    "/evento/:id",
    verificarToken,
    verificarRol("admin"),
    getPagosByEvento
);

// Obtener pagos de un cliente
router.get(
    "/cliente/:id",
    verificarToken,
    verificarRol("admin"),
    getPagosByCliente
);

// Obtener pago por ID
router.get(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    getPagoById
);

// Crear pago
router.post(
    "/",
    verificarToken,
    verificarRol("admin"),
    createPago
);

// Actualizar pago
router.put(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    updatePago
);

// Eliminar pago
router.delete(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    deletePago
);

export default router;