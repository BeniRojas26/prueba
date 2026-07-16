import express from "express";
import {
    getCocteles,
    getCoctelesById,
    createCocteles,
    updateCocteles,
    deleteCocteles
} from "../controllers/cocteles.controller.js"
import { create } from "axios";

const router = express.Router();

router.get("/", getCocteles),
router.get("/:id", getCoctelesById),
router.post("/", createCocteles),
router.put("/:id", updateCocteles),
router.delete("/:id", deleteCocteles)

export default router;