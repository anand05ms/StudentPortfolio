import React, { useEffect, useState } from "react";
import {
  Typography,
  Box,
  Paper,
  CircularProgress,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Button,
} from "@mui/material";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

interface VerifiedAchievement {
  id: number;
  title: string;
  domain: string;
  date?: string;
  status: string;
  student: {
    id: number;
    name: string;
    email: string;
  };
  verifier?: {
    id: number;
    name: string;
  };
}

interface VerifiedProject {
  id: number;
  title: string;
  description?: string;
  createdAt: string;
  status: string;
  user: {
    id: number;
    name: string;
    email: string;
  };
  verifier?: {
    id: number;
    name: string;
  };
}

const AdminDashboard = () => {
  const [achievements, setAchievements] = useState<VerifiedAchievement[]>([]);
  const [projects, setProjects] = useState<VerifiedProject[]>([]);
  const [loadingAchievements, setLoadingAchievements] = useState(true);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchVerifiedAchievements = async () => {
      try {
        const res = await api.get<{ achievements: VerifiedAchievement[] }>(
          "/achievements?status=VERIFIED"
        );
        setAchievements(res.data.achievements);
      } catch (err) {
        console.error("Failed to fetch verified achievements", err);
      } finally {
        setLoadingAchievements(false);
      }
    };
    const fetchVerifiedProjects = async () => {
      try {
        const res = await api.get<{ projects: VerifiedProject[] }>(
          "/projects?status=VERIFIED"
        );
        setProjects(res.data.projects);
      } catch (err) {
        console.error("Failed to fetch verified projects", err);
      } finally {
        setLoadingProjects(false);
      }
    };
    fetchVerifiedAchievements();
    fetchVerifiedProjects();
  }, []);

  const handleRefresh = async () => {
    try {
      await refreshUser();
      setLoadingAchievements(true);
      setLoadingProjects(true);

      const achRes = await api.get<{ achievements: VerifiedAchievement[] }>(
        "/achievements?status=VERIFIED"
      );
      setAchievements(achRes.data.achievements);
      setLoadingAchievements(false);

      const projRes = await api.get<{ projects: VerifiedProject[] }>(
        "/projects?status=VERIFIED"
      );
      setProjects(projRes.data.projects);
      setLoadingProjects(false);
    } catch {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Admin Dashboard
        <Button
          variant="outlined"
          size="small"
          onClick={handleRefresh}
          sx={{ ml: 2 }}
        >
          Refresh
        </Button>
      </Typography>
      <Typography mb={3}>
        Monitor users, manage roles, and oversee the platform.
      </Typography>

      <Typography variant="h6" gutterBottom>
        Verified Achievements
      </Typography>
      {loadingAchievements ? (
        <CircularProgress />
      ) : achievements.length === 0 ? (
        <Typography>No verified achievements available.</Typography>
      ) : (
        <TableContainer component={Paper} sx={{ mb: 4 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Title</TableCell>
                <TableCell>Domain</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Student</TableCell>
                <TableCell>Student Email</TableCell>
                <TableCell>Verified By</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {achievements.map((ach) => (
                <TableRow key={ach.id}>
                  <TableCell>{ach.title}</TableCell>
                  <TableCell>{ach.domain}</TableCell>
                  <TableCell>
                    {ach.date ? new Date(ach.date).toLocaleDateString() : "N/A"}
                  </TableCell>
                  <TableCell>{ach.student.name}</TableCell>
                  <TableCell>{ach.student.email}</TableCell>
                  <TableCell>{ach.verifier?.name || "N/A"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Typography variant="h6" gutterBottom>
        Verified Projects
      </Typography>
      {loadingProjects ? (
        <CircularProgress />
      ) : projects.length === 0 ? (
        <Typography>No verified projects available.</Typography>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Title</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Created At</TableCell>
                <TableCell>Student</TableCell>
                <TableCell>Student Email</TableCell>
                <TableCell>Verified By</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {projects.map((project) => (
                <TableRow key={project.id}>
                  <TableCell>{project.title}</TableCell>
                  <TableCell>{project.description || "N/A"}</TableCell>
                  <TableCell>
                    {new Date(project.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>{project.user.name}</TableCell>
                  <TableCell>{project.user.email}</TableCell>
                  <TableCell>{project.verifier?.name || "N/A"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default AdminDashboard;
