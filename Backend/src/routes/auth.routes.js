import express from "express";
import { login } from "../controllers/auth.controller.js";
import {getClientes } from "../controllers/clientes.controller.js";
import { verificarToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/login", login);
router.get("/", verificarToken, getClientes);

export default router;