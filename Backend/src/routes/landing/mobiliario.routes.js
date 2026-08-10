import { Router } from "express";
import {
  getMobiliario,
  getMobiliarioById,
  createMobiliario,
  updateMobiliario,
  deleteMobiliario,
} from "../../controllers/landing/furniture.controller.js";

const router = Router();

router.get("/", getMobiliario);
router.get("/:id", getMobiliarioById);
router.post("/", createMobiliario);
router.put("/:id", updateMobiliario);
router.delete("/:id", deleteMobiliario);

export default router;