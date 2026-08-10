import { Router } from "express";
import upload from "../../middlewares/upload.middleware.js";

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
router.post("/", upload.single("imagen"), createMobiliario);
router.put("/:id", upload.single("imagen"), updateMobiliario);
router.delete("/:id", deleteMobiliario);

export default router;