import React, { useEffect, useState } from "react";
import { Typography, Box, TextField, Button } from "@mui/material";
import api from "../api/axios";

interface StudentProfile {
  rollNumber?: string;
  program?: string;
  yearOfStudy?: number;
  skills?: any;
  interests?: any;
}

interface Profile {
  name: string;
  department?: string;
  studentProfile?: StudentProfile;
}

interface ProfileResponse {
  profile: Profile;
}

const ProfilePage = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Profile>({
    name: "",
    department: "",
    studentProfile: {},
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get<ProfileResponse>("/profile/me");
        setProfile(res.data.profile);
        setForm({
          name: res.data.profile.name,
          department: res.data.profile.department || "",
          studentProfile: res.data.profile.studentProfile || {},
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    // Update main form or nested studentProfile accordingly
    if (name in form) {
      setForm((f) => ({ ...f, [name]: value }));
    } else {
      setForm((f) => ({
        ...f,
        studentProfile: { ...f.studentProfile, [name]: value },
      }));
    }
  };

  const handleSubmit = async () => {
    try {
      await api.put("/profile/me", form);
      alert("Profile updated");
      setEditing(false);
    } catch (err) {
      alert("Failed to update profile");
      console.error(err);
    }
  };

  if (loading) return <Typography>Loading profile...</Typography>;

  return (
    <Box>
      <Typography variant="h5" mb={3}>
        Profile
      </Typography>
      <TextField
        label="Name"
        name="name"
        value={form.name}
        onChange={handleChange}
        fullWidth
        margin="normal"
        disabled={!editing}
      />
      <TextField
        label="Department"
        name="department"
        value={form.department}
        onChange={handleChange}
        fullWidth
        margin="normal"
        disabled={!editing}
      />
      {/* Additional studentProfile fields can be added here */}

      {!editing ? (
        <Button
          variant="contained"
          onClick={() => setEditing(true)}
          sx={{ mt: 2 }}
        >
          Edit
        </Button>
      ) : (
        <Button
          variant="contained"
          color="primary"
          onClick={handleSubmit}
          sx={{ mt: 2 }}
        >
          Save
        </Button>
      )}
    </Box>
  );
};

export default ProfilePage;
