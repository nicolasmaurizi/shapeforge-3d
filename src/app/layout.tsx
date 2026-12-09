import type { Metadata, Viewport } from "next";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { ThemeRegistry } from "@/theme/ThemeRegistry";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShapeForge 3D",
  description: "A browser-based 3D object configurator for parametric geometry, materials, transforms, and scene files.",
  keywords: ["3D configurator", "Three.js", "React Three Fiber", "parametric geometry", "WebGL"],
  applicationName: "ShapeForge 3D",
  openGraph: { title: "ShapeForge 3D", description: "Create and configure multi-object 3D scenes in the browser.", type: "website" },
  icons: { icon: "/icon.svg", shortcut: "/icon.svg" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b0f14" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AppRouterCacheProvider options={{ key: "css" }}>
          <ThemeRegistry>{children}</ThemeRegistry>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
