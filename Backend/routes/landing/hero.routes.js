import express from "express";
import {
    getHeroBanner,
    updateHeroBanner
} from "../../controllers/landing/hero.controller.js";

import upload from "../../middlewares/upload.middleware.js";

const router = express.Router();

router.get("/", getHeroBanner);

router.put(
    "/",
    upload.single("image"),
    updateHeroBanner
);

export default router;