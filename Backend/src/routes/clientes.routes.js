import express from "express";
import {
    getClientes,
    getClienteById,
    createCliente,
    updateCliente,
    deleteCliente
} from "../controllers/clientes.controller.js";
import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/role.middlewre.js";

const router = express.Router();

router.get("/", verificarToken, verificarRol("admin"), getClientes);
router.get("/:id", verificarToken, verificarRol("admin"), getClienteById);
router.post("/", verificarToken, verificarRol("admin"), createCliente);
router.put("/:id", verificarToken, verificarRol("admin"), updateCliente);
router.delete("/:id", verificarToken, verificarRol("admin"), deleteCliente);

export default router;