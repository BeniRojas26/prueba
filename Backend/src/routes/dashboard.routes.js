import express from "express";

import { getDashboard, getDashboardCliente } from "../controllers/dashboard.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/rol.middleware.js";

const router = express.Router();

// Dashboard administrativo (Requiere rol de admin)
router.get(
    "/",
    verificarToken,
    verificarRol("admin"),
    getDashboard
);

// Dashboard para clientes autenticados
router.get(
    "/cliente",
    verificarToken,
    getDashboardCliente
);

export default router;