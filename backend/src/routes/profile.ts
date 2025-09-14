import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { getMyProfile, updateProfile } from "../controllers/profileController";

const router = Router();

router.get("/me", authenticate, getMyProfile);
router.put("/me", authenticate, updateProfile);

export { router as profileRouter };
