import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { downloadPortfolio } from "../controllers/portfolioController";

const router = Router();

router.get("/download", authenticate, downloadPortfolio);

export { router as portfolioRouter };
