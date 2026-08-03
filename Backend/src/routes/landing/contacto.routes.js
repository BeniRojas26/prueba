import { Router } from "express";
import { getContactInfo, updateContactInfo } from "../../controllers/landing/contacts.controller.js";

const router = Router();

router.get("/", getContactInfo);
router.put("/", updateContactInfo);

export default router;
