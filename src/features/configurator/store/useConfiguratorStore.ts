import { create } from "zustand";
import type { PaletteMode } from "@mui/material";
import type { SceneObjectData, SceneObjectId } from "@/domain/interfaces/scene";

interface ConfiguratorState {
  themeMode: PaletteMode;
  selectedObjectId: SceneObjectId | null;
  sceneObjects: SceneObjectData[];
  setThemeMode: (mode: PaletteMode) => void;
  selectObject: (id: SceneObjectId | null) => void;
}

export const useConfiguratorStore = create<ConfiguratorState>((set) => ({
  themeMode: "dark",
  selectedObjectId: null,
  sceneObjects: [],
  setThemeMode: (themeMode) => set({ themeMode }),
  selectObject: (selectedObjectId) => set({ selectedObjectId }),
}));
