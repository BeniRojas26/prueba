import { Router } from "express";
import {
  getMoments,
  createMoment,
  updateMoment,
  deleteMoment,
} from "../../controllers/landing/moments.controller.js";

const router = Router();

router.get("/", getMoments);
router.post("/", createMoment);
router.put("/:id", updateMoment);
router.delete("/:id", deleteMoment);

export default router;
