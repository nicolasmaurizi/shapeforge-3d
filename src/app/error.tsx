"use client";

import { Button, Paper, Stack, Typography } from "@mui/material";

export default function GlobalError({ reset }: Readonly<{ error: Error & { digest?: string }; reset: () => void }>) {
  return <Paper component="main" role="alert" square sx={{ minHeight: "100vh", display: "grid", placeItems: "center", bgcolor: "background.default" }}><Stack spacing={2} sx={{ maxWidth: 480, p: 4, textAlign: "center", alignItems: "center" }}><Typography variant="h5">ShapeForge 3D needs to recover</Typography><Typography color="text.secondary">The editor encountered an unexpected rendering error. Your locally saved scene was not modified by this screen.</Typography><Button variant="contained" onClick={reset}>Try again</Button></Stack></Paper>;
}
