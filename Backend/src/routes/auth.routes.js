import express from "express";
import { login } from "../controllers/auth.controller.js";
import { getClientes } from "../controllers/clientes.controller.js";
import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

// Rutas públicas de autenticación
router.post("/login", login);

// Rutas protegidas (Requieren token válido y rol de administrador)
router.get("/", verificarToken, verificarRol("admin"), getClientes);

export default router;