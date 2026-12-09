"use client";

import { Button, Stack } from "@mui/material";

export const SCENE_SECTIONS = ["Geometry", "Dimensions", "Materials", "Transformations"] as const;
export type SceneSection = (typeof SCENE_SECTIONS)[number];

export function SceneSectionNavigation({ activeSection, onChange }: Readonly<{ activeSection: SceneSection; onChange: (section: SceneSection) => void }>) {
  return <Stack spacing={1.5} sx={{ mt: 1.5 }}>{SCENE_SECTIONS.map((section) => <Button key={section} onClick={() => onChange(section)} variant={activeSection === section ? "contained" : "text"} color={activeSection === section ? "primary" : "inherit"} sx={{ justifyContent: "flex-start", py: 1.25 }}>{section}</Button>)}</Stack>;
}
