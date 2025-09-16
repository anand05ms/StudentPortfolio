import React from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { TextField, Button, Box, Typography, Container } from "@mui/material";

type LoginValues = { email: string; password: string };

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const formik = useFormik<LoginValues>({
    initialValues: { email: "", password: "" },
    validationSchema: Yup.object({
      email: Yup.string().email("Invalid email").required("Required"),
      password: Yup.string().min(6, "Too short").required("Required"),
    }),
    onSubmit: async (values, { setSubmitting, setErrors }) => {
      try {
        const user = await login(values.email, values.password);

        // Redirect based on user role
        if (user.role === "STUDENT") {
          navigate("/student");
        } else if (user.role === "FACULTY") {
          navigate("/faculty");
        } else if (user.role === "ADMIN") {
          navigate("/admin");
        } else {
          navigate("/"); // fallback route
        }
      } catch (err: any) {
        setErrors({ email: "Invalid credentials" });
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <Container maxWidth="xs" sx={{ mt: 8 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Login
      </Typography>
      <Box component="form" onSubmit={formik.handleSubmit} noValidate>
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
        <Button
          type="submit"
          variant="contained"
          fullWidth
          disabled={formik.isSubmitting}
          sx={{ mt: 2 }}
        >
          Login
        </Button>
        <Typography mt={2}>
          Don't have an account? <Link to="/register">Register here</Link>
        </Typography>
      </Box>
    </Container>
  );
};

export default LoginPage;
