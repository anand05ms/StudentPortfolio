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

interface Achievement {
  id: number;
  title: string;
  domain: string;
  date: string;
  status: string;
  description?: string;
  proofUrl?: string;
}

interface AchievementsResponse {
  achievements: Achievement[];
}

const AchievementsPage = () => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: "",
    domain: "",
    date: "",
    description: "",
    proof: null as File | null,
  });
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState<{
    severity: "success" | "error";
    message: string;
  } | null>(null);

  // Fetch achievements
  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const res = await api.get<AchievementsResponse>("/achievements");
        setAchievements(res.data.achievements);
      } catch (err) {
        console.error("Failed to load achievements", err);
        setAlert({
          severity: "error",
          message: "Failed to fetch achievements",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchAchievements();
  }, []);

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, files } = e.target;
    if (name === "proof" && files && files[0]) {
      setFormData({ ...formData, proof: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // Submit new achievement
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.domain) {
      setAlert({ severity: "error", message: "Title and Domain are required" });
      return;
    }

    setSubmitting(true);
    setAlert(null);

    try {
      const payload = new FormData();
      payload.append("title", formData.title);
      payload.append("domain", formData.domain);
      if (formData.date) payload.append("date", formData.date);
      if (formData.description)
        payload.append("description", formData.description);
      if (formData.proof) payload.append("proof", formData.proof);

      const res = await api.post<{ achievement: Achievement }>(
        "/achievements",
        payload,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      // Add new achievement to list with status PENDING
      setAchievements((prev) => [res.data.achievement, ...prev]);
      setFormData({
        title: "",
        domain: "",
        date: "",
        description: "",
        proof: null,
      });
      setAlert({
        severity: "success",
        message: "Achievement uploaded successfully and pending approval.",
      });
    } catch (err) {
      console.error("Upload failed", err);
      setAlert({ severity: "error", message: "Failed to upload achievement." });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <CircularProgress />;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Achievements
      </Typography>

      {/* Upload New Achievement Form */}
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
        <Typography variant="h6" gutterBottom>
          Upload New Achievement
        </Typography>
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
            label="Domain *"
            name="domain"
            value={formData.domain}
            onChange={handleInputChange}
            fullWidth
            required
          />
          <TextField
            label="Date"
            name="date"
            type="date"
            value={formData.date}
            onChange={handleInputChange}
            InputLabelProps={{ shrink: true }}
            fullWidth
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
          <Button variant="contained" component="label">
            Upload Proof Document
            <input
              type="file"
              hidden
              name="proof"
              onChange={handleInputChange}
            />
          </Button>
          {formData.proof && (
            <Typography variant="body2">
              Selected file: {formData.proof.name}
            </Typography>
          )}
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? "Uploading..." : "Submit Achievement"}
          </Button>
        </Stack>
      </Box>

      {/* Existing Achievements List */}
      <List>
        {achievements.map(
          ({ id, title, domain, date, status, description }) => (
            <React.Fragment key={id}>
              <ListItem>
                <ListItemText
                  primary={`${title} (${status})`}
                  secondary={`Domain: ${domain} | Date: ${
                    date ? new Date(date).toLocaleDateString() : "N/A"
                  }`}
                />
              </ListItem>
              {description && (
                <Typography
                  variant="body2"
                  sx={{ px: 2, pb: 1, color: "text.secondary" }}
                >
                  {description}
                </Typography>
              )}
              <Divider component="li" />
            </React.Fragment>
          )
        )}
      </List>
    </Box>
  );
};

export default AchievementsPage;
