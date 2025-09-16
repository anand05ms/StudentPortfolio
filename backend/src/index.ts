import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { json } from "express";

import { authRouter } from "./routes/auth";
import { achievementsRouter } from "./routes/achievements";
import { profileRouter } from "./routes/profile";
import { portfolioRouter } from "./routes/portfolio";
import { adminRouter } from "./routes/admin";
import { projectRouter } from "./routes/project";
import { feedbackRouter } from "./routes/feedback";

dotenv.config();

const app = express();

// CORS configuration to enable credentials and restrict origin to frontend URL
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

// Middleware for parsing JSON request bodies
app.use(json());

// Static uploads (proofs)
app.use("/uploads", express.static("uploads"));

// API Routes
app.use("/api/auth", authRouter);
app.use("/api/achievements", achievementsRouter);
app.use("/api/profile", profileRouter);
app.use("/api/portfolio", portfolioRouter);
app.use("/api/admin", adminRouter);
app.use("/api/projects", projectRouter);
app.use("/api/feedbacks", feedbackRouter); // pluralized

// Health check endpoint
app.get("/api/health", (_, res) => res.json({ ok: true, ts: new Date() }));

// Root route
const port = Number(process.env.PORT ?? 4000);
app.get("/", (_, res) => res.send("StuVerse backend is running 🚀"));

// Start server
app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});
