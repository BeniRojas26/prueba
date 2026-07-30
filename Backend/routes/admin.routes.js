import { Router } from "express";
import { obtenerAdmins, crearAdmin, actualizarAdmin, eliminarAdmin } from "../controllers/admin.controller.js";

const router = Router();

router.get("/", obtenerAdmins);
router.post("/", crearAdmin);
router.put("/:id", actualizarAdmin);
router.delete("/:id", eliminarAdmin);

export default router;