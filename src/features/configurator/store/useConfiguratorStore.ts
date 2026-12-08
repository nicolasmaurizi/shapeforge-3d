import { create } from "zustand";
import type { PaletteMode } from "@mui/material";
import type { SceneObjectData, SceneObjectId } from "@/domain/interfaces/scene";
import { createDefaultGeometryConfiguration, GeometryType } from "@/domain/entities/GeometryConfiguration";
import { createDefaultSceneObject, getGroundAlignedY } from "@/domain/entities/SceneObject";

interface ConfiguratorState {
  themeMode: PaletteMode;
  selectedObjectId: SceneObjectId | null;
  sceneObjects: SceneObjectData[];
  activeGeometryType: GeometryType;
  gridVisible: boolean;
  axesVisible: boolean;
  setThemeMode: (mode: PaletteMode) => void;
  selectObject: (id: SceneObjectId | null) => void;
  setGridVisible: (visible: boolean) => void;
  setAxesVisible: (visible: boolean) => void;
  changeGeometry: (type: GeometryType) => void;
  resetGeometry: () => void;
}

export const useConfiguratorStore = create<ConfiguratorState>((set) => ({
  themeMode: "dark",
  selectedObjectId: null,
  sceneObjects: [createDefaultSceneObject()],
  activeGeometryType: GeometryType.Box,
  gridVisible: true,
  axesVisible: false,
  setThemeMode: (themeMode) => set({ themeMode }),
  selectObject: (selectedObjectId) => set({ selectedObjectId }),
  setGridVisible: (gridVisible) => set({ gridVisible }),
  setAxesVisible: (axesVisible) => set({ axesVisible }),
  changeGeometry: (type) => set((state) => {
    const currentObject = state.sceneObjects[0] ?? createDefaultSceneObject();
    const geometry = createDefaultGeometryConfiguration(type, currentObject.id);
    return {
      activeGeometryType: type,
      sceneObjects: [{
        ...currentObject,
        name: geometry.name,
        geometry,
        position: [0, getGroundAlignedY(geometry), 0],
      }],
    };
  }),
  resetGeometry: () => set((state) => {
    const sceneObject = createDefaultSceneObject();
    const currentObject = state.sceneObjects[0] ?? sceneObject;
    return { activeGeometryType: GeometryType.Box, sceneObjects: [{ ...sceneObject, id: currentObject.id, geometry: { ...sceneObject.geometry, id: currentObject.id } }] };
  }),
}));

export const selectCurrentSceneObject = (state: ConfiguratorState): SceneObjectData => state.sceneObjects[0] ?? createDefaultSceneObject();
