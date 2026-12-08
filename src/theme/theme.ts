import { createTheme, type PaletteMode } from "@mui/material/styles";

export const createAppTheme = (mode: PaletteMode) =>
  createTheme({
    palette: {
      mode,
      primary: { main: "#4c9dff" },
      background: { default: mode === "dark" ? "#0b0f14" : "#f4f7fb", paper: mode === "dark" ? "#111820" : "#ffffff" },
    },
    typography: { fontFamily: "Arial, Helvetica, sans-serif", h6: { fontWeight: 700 } },
    shape: { borderRadius: 10 },
    components: {
      MuiButton: { styleOverrides: { root: { textTransform: "none", fontWeight: 700 } } },
      MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    },
  });
