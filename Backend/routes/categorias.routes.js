import { Router } from "express";
import {
    getCategorias,
    createCategorias
} from "../controllers/categorias.controller.js";

const router = Router();

router.get("/", getCategorias);
router.post("/", createCategorias);

export default router;