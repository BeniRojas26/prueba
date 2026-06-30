import express from "express";
import {getClientes, getClienteById, createCliente } from "../controllers/clientes.controller.js";

const router = express.Router();

router.get("/", getClientes);
router.get(":id", getClienteById);
router.post("/", createCliente);

export default router;