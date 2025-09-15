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
app.use(cors());
app.use(json());

// Static uploads (proofs)
app.use("/uploads", express.static("uploads"));

// Routes
app.use("/api/auth", authRouter);
app.use("/api/achievements", achievementsRouter);
app.use("/api/profile", profileRouter);
app.use("/api/portfolio", portfolioRouter);
app.use("/api/admin", adminRouter);
app.use("/api/projects", projectRouter);
app.use("/api/feedbacks", feedbackRouter); // 👈 pluralized

// Health
app.get("/api/health", (_, res) => res.json({ ok: true, ts: new Date() }));

// Root
const port = Number(process.env.PORT ?? 4000);
app.get("/", (_, res) => res.send("StuVerse backend is running 🚀"));

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});
