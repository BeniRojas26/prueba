import express from "express";
import {
    getClientes,
    getClienteById,
    getClienteByCorreo, // <-- 1. Importar la función nueva
    createCliente,
    updateCliente,
    deleteCliente
} from "../controllers/clientes.controller.js";
import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

router.get("/", verificarToken, verificarRol("admin"), getClientes);

// 2. IMPORTANTE: Pon esta ruta ANTES de "/:id" para evitar conflictos de coincidencia
router.get("/correo/:correo", verificarToken, verificarRol("admin"), getClienteByCorreo);

router.get("/:id", verificarToken, verificarRol("admin"), getClienteById);
router.post("/", verificarToken, verificarRol("admin"), createCliente);
router.put("/:id", verificarToken, verificarRol("admin"), updateCliente);
router.delete("/:id", verificarToken, verificarRol("admin"), deleteCliente);

export default router;