import React from "react";
import { Typography, Box, Button, Paper } from "@mui/material";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const StudentDashboard = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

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
      <Typography variant="h4" gutterBottom>
        Student Dashboard
      </Typography>
      <Typography mb={3}>
        Welcome, {user?.name}! Manage your profile, achievements, and projects
        here.
      </Typography>

      <Box
        display="flex"
        flexWrap="wrap"
        gap={3}
        justifyContent="space-between"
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

      <Box mt={4}>
        <Button variant="outlined" color="error" onClick={handleLogout}>
          Logout
        </Button>
      </Box>

      <Box mt={4}>
        <Outlet />
      </Box>
    </Box>
  );
};

export default StudentDashboard;
