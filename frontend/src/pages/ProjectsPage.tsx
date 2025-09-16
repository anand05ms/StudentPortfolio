import React, { useEffect, useState } from "react";
import {
  Typography,
  Box,
  List,
  ListItem,
  ListItemText,
  Divider,
  CircularProgress,
  TextField,
  Button,
  Alert,
  Stack,
} from "@mui/material";
import api from "../api/axios";

interface Project {
  id: number;
  title: string;
  description?: string;
  githubUrl?: string;
}

interface ProjectsResponse {
  projects: Project[];
}

const ProjectsPage = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    githubUrl: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState<{
    severity: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get<ProjectsResponse>("/projects/me");
        setProjects(res.data.projects);
      } catch (err) {
        console.error("Failed to load projects", err);
        setAlert({ severity: "error", message: "Failed to fetch projects" });
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setAlert({ severity: "error", message: "Title is required" });
      return;
    }

    setSubmitting(true);
    setAlert(null);

    try {
      const res = await api.post<{ project: Project }>("/projects", formData);
      setProjects((prev) => [res.data.project, ...prev]);
      setFormData({ title: "", description: "", githubUrl: "" });
      setAlert({ severity: "success", message: "Project added successfully" });
    } catch (err) {
      console.error("Add project failed", err);
      setAlert({ severity: "error", message: "Failed to add project" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <CircularProgress />;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Projects
      </Typography>

      {/* New Project Form */}
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          mb: 4,
          p: 2,
          border: "1px solid #ccc",
          borderRadius: 2,
          maxWidth: 600,
        }}
        noValidate
      >
        {alert && (
          <Alert severity={alert.severity} sx={{ mb: 2 }}>
            {alert.message}
          </Alert>
        )}
        <Stack spacing={2}>
          <TextField
            label="Title *"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            fullWidth
            required
          />
          <TextField
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            multiline
            rows={3}
            fullWidth
          />
          <TextField
            label="GitHub URL"
            name="githubUrl"
            value={formData.githubUrl}
            onChange={handleInputChange}
            fullWidth
          />
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? "Adding..." : "Add Project"}
          </Button>
        </Stack>
      </Box>

      {/* Projects List */}
      <List>
        {projects.map(({ id, title, description }) => (
          <React.Fragment key={id}>
            <ListItem>
              <ListItemText primary={title} secondary={description} />
            </ListItem>
            <Divider component="li" />
          </React.Fragment>
        ))}
      </List>
    </Box>
  );
};

export default ProjectsPage;
