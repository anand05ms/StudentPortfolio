import React, { useEffect, useState } from "react";
import {
  Typography,
  Box,
  Paper,
  List,
  ListItem,
  Button,
  TextField,
  Divider,
  CircularProgress,
  Snackbar,
  Alert,
  Stack,
} from "@mui/material";
import api from "../api/axios";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

interface Achievement {
  id: number;
  title: string;
  description?: string;
  domain: string;
  date?: string;
  status: string;
  student?: { id: number; name: string };
  proofUrl?: string;
}

interface Project {
  id: number;
  title: string;
  description?: string;
  status: string;
  student?: { id: number; name: string };
  projectUrl?: string;
}

const FacultyDashboard = () => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingAchievements, setLoadingAchievements] = useState(true);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [comments, setComments] = useState<Record<string, string>>({});
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  const fetchPendingAchievements = async () => {
    setLoadingAchievements(true);
    try {
      const res = await api.get<{ achievements: Achievement[] }>(
        "/achievements?status=PENDING"
      );
      setAchievements(res.data.achievements);
    } catch (err) {
      console.error("Failed to fetch achievements", err);
      setSnackbar({
        open: true,
        message: "Failed to load achievements.",
        severity: "error",
      });
    } finally {
      setLoadingAchievements(false);
    }
  };

  const fetchPendingProjects = async () => {
    setLoadingProjects(true);
    try {
      const res = await api.get<{ projects: Project[] }>(
        "/projects?status=PENDING"
      );
      setProjects(res.data.projects);
    } catch (err) {
      console.error("Failed to fetch projects", err);
      setSnackbar({
        open: true,
        message: "Failed to load projects.",
        severity: "error",
      });
    } finally {
      setLoadingProjects(false);
    }
  };

  useEffect(() => {
    fetchPendingAchievements();
    fetchPendingProjects();
  }, []);

  const handleVerify = async (
    id: number,
    type: "achievement" | "project",
    action: "APPROVED" | "REJECTED"
  ) => {
    const key = `${type[0]}-${id}`;
    setProcessingId(key);
    try {
      await api.put(`/${type}s/${id}/verify`, {
        action,
        comments: comments[key] || "",
      });
      setSnackbar({
        open: true,
        message: `${
          type.charAt(0).toUpperCase() + type.slice(1)
        } ${action.toLowerCase()}`,
        severity: "success",
      });
      if (type === "achievement") {
        setAchievements((prev) => prev.filter((ach) => ach.id !== id));
      } else {
        setProjects((prev) => prev.filter((prj) => prj.id !== id));
      }
      setComments((prev) => {
        const updated = { ...prev };
        delete updated[key];
        return updated;
      });
    } catch (err: any) {
      console.error("Verification failed:", err.response ?? err.message ?? err);
      let msg = "Verification failed";
      if (err.response?.data?.message) msg += `: ${err.response.data.message}`;
      setSnackbar({
        open: true,
        message: msg,
        severity: "error",
      });
    } finally {
      setProcessingId(null);
    }
  };

  const handleRefresh = async () => {
    try {
      await refreshUser();
      await fetchPendingAchievements();
      await fetchPendingProjects();
    } catch {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  if (loadingAchievements || loadingProjects) return <CircularProgress />;

  const renderItem = (
    item: Achievement | Project,
    type: "achievement" | "project"
  ) => {
    const key = `${type[0]}-${item.id}`;
    const isAchievement = type === "achievement";

    return (
      <Paper key={key} sx={{ p: 2, mb: 2 }}>
        <ListItem
          alignItems="flex-start"
          sx={{ flexDirection: "column", alignItems: "stretch" }}
        >
          <Typography variant="h6" gutterBottom>
            {item.title ?? "Untitled"}
          </Typography>
          <Typography variant="subtitle2" color="text.secondary">
            Student: {item.student?.name ?? "Unknown"}
            {isAchievement &&
              ` | Domain: ${(item as Achievement).domain ?? "N/A"}`}{" "}
            | Date:{" "}
            {isAchievement && (item as Achievement).date
              ? new Date((item as Achievement).date!).toLocaleDateString()
              : "N/A"}
          </Typography>
          {item.description && (
            <Typography mt={1}>{item.description}</Typography>
          )}
          {isAchievement && (item as Achievement).proofUrl && (
            <Box mt={1}>
              <a
                href={`http://localhost:4000${(item as Achievement).proofUrl}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                View Proof Document
              </a>
            </Box>
          )}
          {!isAchievement && (item as Project).projectUrl && (
            <Box mt={1}>
              <a
                href={(item as Project).projectUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                View Project Link
              </a>
            </Box>
          )}

          <TextField
            label="Comments (optional, add clarifying remarks or reasons for rejection)"
            multiline
            rows={3}
            value={comments[key] || ""}
            onChange={(e) =>
              setComments({ ...comments, [key]: e.target.value })
            }
            sx={{ mt: 2 }}
          />

          <Stack direction="row" spacing={2} mt={2}>
            <Button
              variant="contained"
              color="success"
              disabled={processingId === key}
              onClick={() => handleVerify(item.id, type, "APPROVED")}
            >
              Approve
            </Button>
            <Button
              variant="outlined"
              color="error"
              disabled={processingId === key}
              onClick={() => handleVerify(item.id, type, "REJECTED")}
            >
              Reject
            </Button>
          </Stack>
        </ListItem>
        <Divider sx={{ mt: 2 }} />
      </Paper>
    );
  };

  return (
    <Box p={3}>
      <Box display="flex" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1" sx={{ flexGrow: 1 }}>
          Faculty Dashboard - Verify Student Submissions
        </Typography>
        <Button variant="outlined" size="small" onClick={handleRefresh}>
          Refresh
        </Button>
      </Box>

      <Typography variant="h5" gutterBottom>
        Pending Achievements
      </Typography>
      {achievements.length === 0 ? (
        <Typography mb={4}>
          No pending achievements for verification.
        </Typography>
      ) : (
        <List>
          {achievements.map((achievement) =>
            renderItem(achievement, "achievement")
          )}
        </List>
      )}

      <Typography variant="h5" gutterBottom sx={{ mt: 6 }}>
        Pending Projects
      </Typography>
      {projects.length === 0 ? (
        <Typography>No pending projects for verification.</Typography>
      ) : (
        <List>{projects.map((project) => renderItem(project, "project"))}</List>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default FacultyDashboard;
