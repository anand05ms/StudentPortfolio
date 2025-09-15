// src/controllers/projectController.ts
import { Request, Response } from "express";
import { prisma } from "../prisma";

// Create a new project
export const createProject = async (req: any, res: Response) => {
  try {
    const userId = req.user.id;
    const { title, description, githubUrl } = req.body;

    const project = await prisma.project.create({
      data: { title, description, githubUrl, userId },
    });

    res.json({ project });
  } catch (err) {
    console.error("createProject error:", err);
    res.status(500).json({ error: "server error" });
  }
};

// Get all projects of logged-in user
export const getMyProjects = async (req: any, res: Response) => {
  try {
    const userId = req.user.id;
    const projects = await prisma.project.findMany({
      where: { userId },
      include: { feedbacks: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({ projects });
  } catch (err) {
    console.error("getMyProjects error:", err);
    res.status(500).json({ error: "server error" });
  }
};

// Get all projects (general / admin view)
export const getAllProjects = async (req: any, res: Response) => {
  try {
    const projects = await prisma.project.findMany({
      include: {
        feedbacks: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ projects });
  } catch (err) {
    console.error("getAllProjects error:", err);
    res.status(500).json({ error: "server error" });
  }
};

// Get single project by ID
export const getProjectById = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const project = await prisma.project.findUnique({
      where: { id: Number(id) },
      include: {
        feedbacks: { include: { teacher: { select: { id: true, name: true } } } },
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (!project) return res.status(404).json({ error: "Project not found" });
    res.json({ project });
  } catch (err) {
    console.error("getProjectById error:", err);
    res.status(500).json({ error: "server error" });
  }
};

// Update project
export const updateProject = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, githubUrl } = req.body;

    const updated = await prisma.project.update({
      where: { id: Number(id) },
      data: { title, description, githubUrl },
    });

    res.json({ updated });
  } catch (err: any) {
    console.error("updateProject error:", err);
    if (err.code === "P2025")
      return res.status(404).json({ error: "Project not found" });
    res.status(500).json({ error: "server error" });
  }
};

// Delete project (cascades feedback deletion)
export const deleteProject = async (req: any, res: Response) => {
  try {
    const { id } = req.params;

    // Delete project along with feedbacks if they exist
    await prisma.project.delete({
      where: { id: Number(id) },
    });

    res.json({ ok: true });
  } catch (err: any) {
    console.error("deleteProject error:", err);
    if (err.code === "P2025")
      return res.status(404).json({ error: "Project not found" });
    res.status(500).json({ error: "server error" });
  }
};
