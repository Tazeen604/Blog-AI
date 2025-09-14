import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";
import "./index.css";

const theme = createTheme({
  palette: {
    background: {
      default: "#f8ede3", // light beige
      paper: "#fffaf3",   // off white for cards/forms
    },
    primary: {
      main: "#5c4033", // coffee brown
    },
    secondary: {
      main: "#a1887f", // lighter brown
    },
    text: {
      primary: "#3e2723",
      secondary: "#5d4037",
    },
  },
  shape: {
    borderRadius: 12,
  },
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
);
