import React, { useEffect, useState } from "react";
import {
  Typography,
  Box,
  Paper,
  List,
  ListItem,
  ListItemText,
  Button,
  TextField,
  Divider,
  CircularProgress,
  Snackbar,
  Alert,
  Stack,
} from "@mui/material";
import api from "../api/axios";

interface Achievement {
  id: number;
  title: string;
  description?: string;
  domain: string;
  date?: string;
  status: string;
  student: { id: number; name: string };
  proofUrl?: string;
}

const FacultyDashboard = () => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState<Record<number, string>>({});
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    const fetchPending = async () => {
      try {
        const res = await api.get<{ achievements: Achievement[] }>(
          "/achievements?status=PENDING"
        );
        setAchievements(res.data.achievements);
      } catch (err) {
        console.error("Failed to fetch achievements", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPending();
  }, []);

  const handleVerify = async (id: number, action: "APPROVED" | "REJECTED") => {
    setProcessingId(id);
    try {
      await api.put(`/achievements/${id}/verify`, {
        action,
        comments: comments[id] || "",
      });
      setSnackbar({
        open: true,
        message: `Achievement ${action.toLowerCase()}`,
        severity: "success",
      });
      setAchievements((prev) => prev.filter((ach) => ach.id !== id));
      setComments((prev) => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });
    } catch (err) {
      console.error("Verification failed", err);
      setSnackbar({
        open: true,
        message: "Verification failed",
        severity: "error",
      });
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) return <CircularProgress />;

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Faculty Dashboard - Verify Student Achievements
      </Typography>

      {achievements.length === 0 ? (
        <Typography>No pending achievements for verification.</Typography>
      ) : (
        <List>
          {achievements.map(
            ({
              id,
              title,
              description,
              domain,
              date,
              student,
              proofUrl,
              status,
            }) => (
              <Paper key={id} sx={{ p: 2, mb: 2 }}>
                <ListItem
                  alignItems="flex-start"
                  sx={{ flexDirection: "column", alignItems: "stretch" }}
                >
                  <Typography variant="h6">{title}</Typography>
                  <Typography variant="subtitle2" color="text.secondary">
                    Student: {student.name} | Domain: {domain} | Date:{" "}
                    {date ? new Date(date).toLocaleDateString() : "N/A"}
                  </Typography>
                  <Typography mt={1}>
                    {description || "No description provided."}
                  </Typography>
                  {proofUrl && (
                    <Box mt={1}>
                      <a
                        href={`http://localhost:4000${proofUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Proof Document
                      </a>
                    </Box>
                  )}

                  <TextField
                    label="Comments (optional)"
                    multiline
                    rows={3}
                    value={comments[id] || ""}
                    onChange={(e) =>
                      setComments({ ...comments, [id]: e.target.value })
                    }
                    sx={{ mt: 2 }}
                  />

                  <Stack direction="row" spacing={2} mt={2}>
                    <Button
                      variant="contained"
                      color="success"
                      disabled={processingId === id}
                      onClick={() => handleVerify(id, "APPROVED")}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      disabled={processingId === id}
                      onClick={() => handleVerify(id, "REJECTED")}
                    >
                      Reject
                    </Button>
                  </Stack>
                </ListItem>
                <Divider sx={{ mt: 2 }} />
              </Paper>
            )
          )}
        </List>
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
