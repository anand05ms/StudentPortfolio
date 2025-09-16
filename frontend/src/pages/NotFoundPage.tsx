import React from "react";
import { Typography, Box } from "@mui/material";

const NotFoundPage = () => {
  return (
    <Box p={3} textAlign="center">
      <Typography variant="h3" gutterBottom>
        404 - Page Not Found
      </Typography>
      <Typography>The requested page does not exist.</Typography>
    </Box>
  );
};

export default NotFoundPage;
