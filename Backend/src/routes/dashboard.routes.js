import express from "express";

import { getDashboard, getDashboardCliente } from "../controllers/dashboard.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";


const router = express.Router();


router.get(
    "/",
    verificarToken,
    verificarRol("admin"),
    getDashboard
);

router.get(
    "/cliente",
    verificarToken,
    getDashboardCliente
);


export default router;