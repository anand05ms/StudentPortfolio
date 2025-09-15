// src/routes/project.ts
import { Router } from "express";
import { authenticate, requireRole } from "../middleware/auth";
import {
  createProject,
  getMyProjects,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from "../controllers/projectController";

const router = Router();

// Create a new project
router.post("/", authenticate, createProject);

// Get all projects for logged-in user
router.get("/me", authenticate, getMyProjects);

// Get all projects (admin or general view)
router.get("/", authenticate, getAllProjects);

// Get single project by ID
router.get("/:id", authenticate, getProjectById);

// Update project by ID
router.put("/:id", authenticate, updateProject);

// Delete project by ID
router.delete("/:id", authenticate, deleteProject);

export { router as projectRouter };
