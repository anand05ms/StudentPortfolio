import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#0D47A1", // Darker, richer blue for vibrance
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#f50057", // Bright pink/red accent
      contrastText: "#ffffff",
    },
    error: {
      main: "#d32f2f",
    },
    warning: {
      main: "#ff9800", // Orange warning for diversity
    },
    info: {
      main: "#2196f3",
    },
    success: {
      main: "#4caf50", // Green success color
    },
    background: {
      default: "#e3f2fd", // Light blue tint background for vibrance
      paper: "#ffffff",
    },
    text: {
      primary: "#212121",
      secondary: "#424242",
    },
  },
  typography: {
    fontFamily: "'Poppins', 'Roboto', 'Helvetica', 'Arial', sans-serif",
    h4: {
      fontWeight: 700,
      color: "#0D47A1",
    },
    h5: {
      fontWeight: 600,
      color: "#0D47A1",
    },
    body1: {
      lineHeight: 1.7,
      color: "#333333",
      fontSize: "1rem",
    },
    button: {
      textTransform: "none",
      fontWeight: "700",
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          padding: "10px 24px",
          boxShadow: "0 4px 12px rgba(21, 101, 192, 0.4)",
          transition: "all 0.3s ease",
          "&:hover": {
            boxShadow: "0 8px 20px rgba(21, 101, 192, 0.6)",
            backgroundColor: "#083e7a",
          },
        },
        containedPrimary: {
          backgroundColor: "#1565c0",
          "&:hover": {
            backgroundColor: "#0d47a1",
          },
        },
        containedSecondary: {
          backgroundColor: "#f50057",
          "&:hover": {
            backgroundColor: "#ab003c",
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          padding: "20px",
          boxShadow: "0 6px 20px rgba(21, 101, 192, 0.12)",
          background: "linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)", // subtle gradient for vibrance
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        colorPrimary: {
          backgroundColor: "#0D47A1",
          color: "#fff",
        },
      },
    },
  },
});

export default theme;
