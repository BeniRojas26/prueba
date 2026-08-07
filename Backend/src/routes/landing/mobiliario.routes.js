import { Router } from "express";
import {
  getMobiliario,
  createMobiliario,
  updateMobiliario,
  deleteMobiliario,
} from "../../controllers/mobiliario.controller.js";

const router = Router();

router.get("/", getMobiliario);
router.post("/", createMobiliario);
router.put("/:id", updateMobiliario);
router.delete("/:id", deleteMobiliario);

export default router;