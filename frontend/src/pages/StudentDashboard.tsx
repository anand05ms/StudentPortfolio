import React, { useEffect, useState } from "react";
import {
  Typography,
  Box,
  Button,
  Paper,
  List,
  ListItem,
  CircularProgress,
} from "@mui/material";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../api/axios";

interface FacultyComment {
  id: number; // unique comment id
  type: "achievement" | "project";
  itemId: number; // achievementId or projectId
  title: string; // achievementTitle or projectTitle
  comment: string;
  date: string;
  status: "REJECTED" | "APPROVED" | "PENDING" | string;
}

const StudentDashboard = () => {
  const { logout, user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [facultyComments, setFacultyComments] = useState<FacultyComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleRefresh = async () => {
    try {
      await refreshUser();
      await fetchFacultyComments();
    } catch {
      logout();
      navigate("/login");
    }
  };

  const fetchFacultyComments = async () => {
    setLoadingComments(true);
    try {
      // Assumes backend API provides unified comments endpoint with type field
      const res = await api.get<{ comments: FacultyComment[] }>("/feedback");
      setFacultyComments(res.data.comments);
    } catch (err) {
      console.error("Failed to load faculty comments", err);
      setFacultyComments([]);
    } finally {
      setLoadingComments(false);
    }
  };

  useEffect(() => {
    fetchFacultyComments();
  }, []);

  const cards = [
    {
      title: "Profile",
      desc: "Update your personal information",
      path: "profile",
    },
    {
      title: "Achievements",
      desc: "Manage your achievements",
      path: "achievements",
    },
    {
      title: "Projects",
      desc: "View and manage your projects",
      path: "projects",
    },
  ];

  return (
    <Box p={3}>
      <Box display="flex" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1" sx={{ flexGrow: 1 }}>
          Student Dashboard
        </Typography>
        <Button
          variant="outlined"
          size="small"
          onClick={handleRefresh}
          sx={{ mr: 2 }}
        >
          Refresh
        </Button>
        <Button variant="outlined" color="error" onClick={handleLogout}>
          Logout
        </Button>
      </Box>

      <Typography mb={3}>
        Welcome, {user?.name}! Manage your profile, achievements, and projects
        here.
      </Typography>

      <Box
        display="flex"
        flexWrap="wrap"
        gap={3}
        justifyContent="space-between"
        mb={5}
      >
        {cards.map(({ title, desc, path }) => (
          <Paper
            key={path}
            sx={{
              p: 2,
              flex: "1 1 calc(33% - 16px)",
              minWidth: 250,
              boxSizing: "border-box",
            }}
            elevation={3}
          >
            <Typography variant="h6" gutterBottom>
              {title}
            </Typography>
            <Typography variant="body2" mb={2}>
              {desc}
            </Typography>
            <Button
              variant="contained"
              component={Link}
              to={`/student/${path}`}
              fullWidth
            >
              Go to {title}
            </Button>
          </Paper>
        ))}
      </Box>

      <Box>
        <Typography variant="h5" gutterBottom>
          Feedback from Faculty (Achievements & Projects)
        </Typography>
        {loadingComments ? (
          <Typography>Loading comments...</Typography>
        ) : facultyComments.length === 0 ? (
          <Typography>No feedback available yet.</Typography>
        ) : (
          <List>
            {facultyComments.map(
              ({ id, type, itemId, title, comment, date, status }) => (
                <Paper key={id} sx={{ p: 2, mb: 2 }}>
                  <ListItem
                    sx={{ flexDirection: "column", alignItems: "flex-start" }}
                  >
                    <Typography variant="h6" gutterBottom>
                      [{type.toUpperCase()}] {title}
                    </Typography>
                    <Typography
                      variant="subtitle2"
                      color="text.secondary"
                      gutterBottom
                    >
                      Status: {status} | Date:{" "}
                      {new Date(date).toLocaleDateString()}
                    </Typography>
                    <Typography variant="body1">{comment}</Typography>
                  </ListItem>
                </Paper>
              )
            )}
          </List>
        )}
      </Box>

      <Box mt={5}>
        <Outlet />
      </Box>
    </Box>
  );
};

export default StudentDashboard;
