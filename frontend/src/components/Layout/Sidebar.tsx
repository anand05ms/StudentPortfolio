import React from "react";
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
} from "@mui/material";

import { Home, Person, School, Work, VerifiedUser } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const drawerWidth = 240;

const Sidebar = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  // Role-based menu items
  const menuItems = {
    STUDENT: [
      { text: "Home", icon: <Home />, path: "/student" },
      { text: "Profile", icon: <Person />, path: "/student/profile" },
      {
        text: "Achievements",
        icon: <VerifiedUser />,
        path: "/student/achievements",
      },
      { text: "Projects", icon: <Work />, path: "/student/projects" },
    ],
    FACULTY: [
      { text: "Home", icon: <Home />, path: "/faculty" },
      {
        text: "Achievements",
        icon: <VerifiedUser />,
        path: "/faculty/achievements",
      },
      { text: "Projects", icon: <Work />, path: "/faculty/projects" },
      { text: "Profile", icon: <Person />, path: "/faculty/profile" },
    ],
    ADMIN: [
      { text: "Home", icon: <Home />, path: "/admin" },
      { text: "User Management", icon: <School />, path: "/admin/users" },
      { text: "Profile", icon: <Person />, path: "/admin/profile" },
    ],
  };

  const items = menuItems[user.role];

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: "border-box" },
      }}
    >
      <Toolbar />
      <List>
        {items.map(({ text, icon, path }) => (
          <ListItem key={text} disablePadding>
            <ListItemButton onClick={() => navigate(path)}>
              <ListItemIcon>{icon}</ListItemIcon>
              <ListItemText primary={text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Drawer>
  );
};

export default Sidebar;
