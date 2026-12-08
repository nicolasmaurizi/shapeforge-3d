import { create } from "zustand";
import type { PaletteMode } from "@mui/material";
import type { SceneObjectData, SceneObjectId } from "@/domain/interfaces/scene";

interface ConfiguratorState {
  themeMode: PaletteMode;
  selectedObjectId: SceneObjectId | null;
  sceneObjects: SceneObjectData[];
  gridVisible: boolean;
  axesVisible: boolean;
  setThemeMode: (mode: PaletteMode) => void;
  selectObject: (id: SceneObjectId | null) => void;
  setGridVisible: (visible: boolean) => void;
  setAxesVisible: (visible: boolean) => void;
}

export const useConfiguratorStore = create<ConfiguratorState>((set) => ({
  themeMode: "dark",
  selectedObjectId: null,
  sceneObjects: [],
  gridVisible: true,
  axesVisible: false,
  setThemeMode: (themeMode) => set({ themeMode }),
  selectObject: (selectedObjectId) => set({ selectedObjectId }),
  setGridVisible: (gridVisible) => set({ gridVisible }),
  setAxesVisible: (axesVisible) => set({ axesVisible }),
}));
