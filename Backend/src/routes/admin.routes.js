import { Router } from "express";
import { obtenerAdmins, crearAdmin, actualizarAdmin, eliminarAdmin } from "../controllers/admin.controller.js";
import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/rol.middleware.js";

const router = Router();

// Aplicar seguridad a todas las rutas de administración
router.use(verificarToken, verificarRol("admin"));

router.get("/", obtenerAdmins);
router.post("/", crearAdmin);
router.put("/:id", actualizarAdmin);
router.delete("/:id", eliminarAdmin);

export default router;