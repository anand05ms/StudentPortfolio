import React from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import StudentDashboard from "./pages/StudentDashboard";
import FacultyDashboard from "./pages/FacultyDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ProfilePage from "./pages/ProfilePage";
import AchievementsPage from "./pages/AchievementsPage";
import ProjectsPage from "./pages/ProjectsPage";
import NotFoundPage from "./pages/NotFoundPage";
import NotAuthorizedPage from "./pages/NotAuthorizedPage";
import ProtectedRoute from "./components/Layout/ProtectedRoute";

const App = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/login" replace />} />

    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />

    <Route
      path="/student/*"
      element={
        <ProtectedRoute allowedRoles={["STUDENT"]}>
          <StudentDashboard />
        </ProtectedRoute>
      }
    >
      <Route path="profile" element={<ProfilePage />} />
      <Route path="achievements" element={<AchievementsPage />} />
      <Route path="projects" element={<ProjectsPage />} />
    </Route>

    <Route
      path="/faculty/*"
      element={
        <ProtectedRoute allowedRoles={["FACULTY"]}>
          <FacultyDashboard />
        </ProtectedRoute>
      }
    />

    <Route
      path="/admin/*"
      element={
        <ProtectedRoute allowedRoles={["ADMIN"]}>
          <AdminDashboard />
        </ProtectedRoute>
      }
    />

    <Route path="/not-authorized" element={<NotAuthorizedPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
);

export default App;
