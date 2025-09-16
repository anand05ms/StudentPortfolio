import React from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import {
  TextField,
  Button,
  Box,
  Typography,
  Container,
  MenuItem,
} from "@mui/material";

// Define the RegisterData interface used for typing form values
interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: "STUDENT" | "FACULTY" | "ADMIN";
  department?: string;
}

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const formik = useFormik<RegisterData>({
    initialValues: {
      name: "",
      email: "",
      password: "",
      role: "STUDENT", // correctly typed literal
      department: "",
    },
    validationSchema: Yup.object({
      name: Yup.string().required("Required"),
      email: Yup.string().email("Invalid email").required("Required"),
      password: Yup.string().min(6, "Too short").required("Required"),
      role: Yup.string()
        .oneOf(["STUDENT", "FACULTY", "ADMIN"] as const)
        .required("Required"),
      department: Yup.string(),
    }),
    onSubmit: async (values, { setSubmitting, setErrors }) => {
      try {
        await register(values);
        navigate("/");
      } catch (err: any) {
        setErrors({ email: "Failed to register" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <Container maxWidth="xs" sx={{ mt: 8 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Register
      </Typography>
      <Box component="form" onSubmit={formik.handleSubmit} noValidate>
        <TextField
          fullWidth
          margin="normal"
          id="name"
          label="Name"
          {...formik.getFieldProps("name")}
          error={!!formik.touched.name && !!formik.errors.name}
          helperText={formik.touched.name && formik.errors.name}
        />
        <TextField
          fullWidth
          margin="normal"
          id="email"
          label="Email"
          {...formik.getFieldProps("email")}
          error={!!formik.touched.email && !!formik.errors.email}
          helperText={formik.touched.email && formik.errors.email}
        />
        <TextField
          fullWidth
          type="password"
          margin="normal"
          id="password"
          label="Password"
          {...formik.getFieldProps("password")}
          error={!!formik.touched.password && !!formik.errors.password}
          helperText={formik.touched.password && formik.errors.password}
        />
        <TextField
          select
          fullWidth
          margin="normal"
          id="role"
          label="Role"
          {...formik.getFieldProps("role")}
          error={!!formik.touched.role && !!formik.errors.role}
          helperText={formik.touched.role && formik.errors.role}
        >
          <MenuItem value="STUDENT">Student</MenuItem>
          <MenuItem value="FACULTY">Faculty</MenuItem>
          <MenuItem value="ADMIN">Admin</MenuItem>
        </TextField>
        <TextField
          fullWidth
          margin="normal"
          id="department"
          label="Department (Optional)"
          {...formik.getFieldProps("department")}
          error={!!formik.touched.department && !!formik.errors.department}
          helperText={formik.touched.department && formik.errors.department}
        />
        <Button
          type="submit"
          variant="contained"
          fullWidth
          disabled={formik.isSubmitting}
          sx={{ mt: 2 }}
        >
          Register
        </Button>
        <Typography mt={2}>
          Already have an account? <Link to="/login">Login here</Link>
        </Typography>
      </Box>
    </Container>
  );
};

export default RegisterPage;
