import React, { useEffect, useState } from "react";
import {
  Typography,
  Box,
  Paper,
  List,
  ListItem,
  ListItemText,
  Divider,
  CircularProgress,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";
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
  user: {
    id: number;
    name: string;
    email: string;
  };
}

const AdminDashboard = () => {
  const [achievements, setAchievements] = useState<VerifiedAchievement[]>([]);
  const [projects, setProjects] = useState<VerifiedProject[]>([]);
  const [loadingAchievements, setLoadingAchievements] = useState(true);
  const [loadingProjects, setLoadingProjects] = useState(true);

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
        const res = await api.get<{ projects: VerifiedProject[] }>("/projects");
        setProjects(res.data.projects);
      } catch (err) {
        console.error("Failed to fetch projects", err);
      } finally {
        setLoadingProjects(false);
      }
    };
    fetchVerifiedAchievements();
    fetchVerifiedProjects();
  }, []);

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Admin Dashboard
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
        Projects
      </Typography>
      {loadingProjects ? (
        <CircularProgress />
      ) : projects.length === 0 ? (
        <Typography>No projects available.</Typography>
      ) : (
        <List>
          {projects.map(({ id, title, description, user, createdAt }) => (
            <Paper key={id} sx={{ p: 2, mb: 2 }}>
              <ListItem
                alignItems="flex-start"
                sx={{ flexDirection: "column", alignItems: "flex-start" }}
              >
                <Typography variant="h6">{title}</Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  By: {user.name} ({user.email}) | Created:{" "}
                  {new Date(createdAt).toLocaleDateString()}
                </Typography>
                {description && (
                  <Typography variant="body1">{description}</Typography>
                )}
              </ListItem>
              <Divider sx={{ mt: 1 }} />
            </Paper>
          ))}
        </List>
      )}
    </Box>
  );
};

export default AdminDashboard;
