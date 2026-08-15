import { Router } from "express";

import {
    getCategorias,
    createCategorias,
    updateCategoria,
    deleteCategoria
} from "../controllers/categorias.controller.js";

import { verificarToken } from "../middlewares/auth.middlewAre.js";
import { verificarRol } from "../middlewares/role.middlewre.js";


const router = Router();


/* =========================================================
   GET: VER CATEGORÍAS
   Público
========================================================= */

router.get(
    "/",
    getCategorias
);


/* =========================================================
   POST: CREAR CATEGORÍA
   Solo administrador
========================================================= */

router.post(
    "/",
    verificarToken,
    verificarRol("admin"),
    createCategorias
);


/* =========================================================
   PUT: ACTUALIZAR CATEGORÍA
   Solo administrador
========================================================= */

router.put(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    updateCategoria
);


/* =========================================================
   DELETE: ELIMINAR CATEGORÍA
   Solo administrador
========================================================= */

router.delete(
    "/:id",
    verificarToken,
    verificarRol("admin"),
    deleteCategoria
);


export default router;