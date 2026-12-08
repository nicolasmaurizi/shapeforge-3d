import { create } from "zustand";
import type { PaletteMode } from "@mui/material";
import type { SceneObjectData, SceneObjectId } from "@/domain/interfaces/scene";
import { createDefaultGeometryConfiguration, GeometryType, type GeometryParameterKey } from "@/domain/entities/GeometryConfiguration";
import { createDefaultSceneObject } from "@/domain/entities/SceneObject";
import { GeometryParameterService, type GeometryParameterUpdateResult } from "@/domain/services/GeometryParameterService";
import { MaterialPreset, TexturePreset, type MaterialPropertyKey } from "@/domain/entities/MaterialConfiguration";
import { MaterialService, type MaterialUpdateResult } from "@/domain/services/MaterialService";
import type { ObjectTransform, TransformAxis, TransformMode, TransformSpace } from "@/domain/entities/ObjectTransform";
import { ObjectTransformService, type TransformUpdateResult } from "@/domain/services/ObjectTransformService";

interface ConfiguratorState {
  themeMode: PaletteMode;
  selectedObjectId: SceneObjectId | null;
  sceneObjects: SceneObjectData[];
  activeGeometryType: GeometryType;
  gridVisible: boolean;
  axesVisible: boolean;
  transformMode: TransformMode;
  transformSpace: TransformSpace;
  setThemeMode: (mode: PaletteMode) => void;
  selectObject: (id: SceneObjectId | null) => void;
  setGridVisible: (visible: boolean) => void;
  setAxesVisible: (visible: boolean) => void;
  changeGeometry: (type: GeometryType) => void;
  resetGeometry: () => void;
  updateGeometryParameter: (key: GeometryParameterKey, value: number) => GeometryParameterUpdateResult;
  resetGeometryParameters: () => void;
  setMaterialPreset: (preset: MaterialPreset) => void;
  updateMaterialProperty: (key: MaterialPropertyKey, value: number) => MaterialUpdateResult;
  setMaterialColor: (value: string) => MaterialUpdateResult;
  setMaterialTexture: (texture: TexturePreset) => void;
  toggleWireframe: (enabled: boolean) => void;
  resetMaterial: () => void;
  updateObjectPosition: (axis: TransformAxis, value: number) => TransformUpdateResult;
  updateObjectRotation: (axis: TransformAxis, value: number) => TransformUpdateResult;
  updateObjectScale: (axis: TransformAxis, value: number) => TransformUpdateResult;
  applyObjectTransform: (transform: ObjectTransform) => TransformUpdateResult;
  setTransformMode: (mode: TransformMode) => void;
  setTransformSpace: (space: TransformSpace) => void;
  resetObjectTransform: () => void;
}

export const useConfiguratorStore = create<ConfiguratorState>((set) => ({
  themeMode: "dark",
  selectedObjectId: null,
  sceneObjects: [createDefaultSceneObject()],
  activeGeometryType: GeometryType.Box,
  gridVisible: true,
  axesVisible: false,
  transformMode: "translate",
  transformSpace: "world",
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
        position: currentObject.position,
      }],
    };
  }),
  resetGeometry: () => set((state) => {
    const sceneObject = createDefaultSceneObject();
    const currentObject = state.sceneObjects[0] ?? sceneObject;
    return { activeGeometryType: GeometryType.Box, sceneObjects: [{ ...sceneObject, id: currentObject.id, geometry: { ...sceneObject.geometry, id: currentObject.id } }] };
  }),
  updateGeometryParameter: (key, value) => {
    let result: GeometryParameterUpdateResult = { success: false, error: "Unable to update geometry parameter." };
    set((state) => {
      const currentObject = state.sceneObjects[0] ?? createDefaultSceneObject();
      result = GeometryParameterService.update(currentObject.geometry, key, value);
      if (!result.success) return state;
      return {
        sceneObjects: [{ ...currentObject, geometry: result.configuration }],
      };
    });
    return result;
  },
  resetGeometryParameters: () => set((state) => {
    const currentObject = state.sceneObjects[0] ?? createDefaultSceneObject();
    const geometry = GeometryParameterService.reset(currentObject.geometry);
    return { sceneObjects: [{ ...currentObject, geometry }] };
  }),
  setMaterialPreset: (preset) => set((state) => {
    const currentObject = state.sceneObjects[0] ?? createDefaultSceneObject();
    return { sceneObjects: [{ ...currentObject, material: MaterialService.applyPreset(currentObject.material, preset) }] };
  }),
  updateMaterialProperty: (key, value) => {
    let result: MaterialUpdateResult = { success: false, error: "Unable to update material property." };
    set((state) => {
      const currentObject = state.sceneObjects[0] ?? createDefaultSceneObject();
      result = MaterialService.updateProperty(currentObject.material, key, value);
      if (!result.success) return state;
      return { sceneObjects: [{ ...currentObject, material: result.configuration }] };
    });
    return result;
  },
  setMaterialColor: (value) => {
    let result: MaterialUpdateResult = { success: false, error: "Unable to update material color." };
    set((state) => {
      const currentObject = state.sceneObjects[0] ?? createDefaultSceneObject();
      result = MaterialService.setColor(currentObject.material, value);
      if (!result.success) return state;
      return { sceneObjects: [{ ...currentObject, material: result.configuration }] };
    });
    return result;
  },
  setMaterialTexture: (texture) => set((state) => {
    const currentObject = state.sceneObjects[0] ?? createDefaultSceneObject();
    return { sceneObjects: [{ ...currentObject, material: MaterialService.setTexture(currentObject.material, texture) }] };
  }),
  toggleWireframe: (enabled) => set((state) => {
    const currentObject = state.sceneObjects[0] ?? createDefaultSceneObject();
    return { sceneObjects: [{ ...currentObject, material: MaterialService.setWireframe(currentObject.material, enabled) }] };
  }),
  resetMaterial: () => set((state) => {
    const currentObject = state.sceneObjects[0] ?? createDefaultSceneObject();
    return { sceneObjects: [{ ...currentObject, material: MaterialService.reset() }] };
  }),
  updateObjectPosition: (axis, value) => updateTransformAxis("position", axis, value, set),
  updateObjectRotation: (axis, value) => updateTransformAxis("rotation", axis, value, set),
  updateObjectScale: (axis, value) => updateTransformAxis("scale", axis, value, set),
  applyObjectTransform: (transform) => {
    const result = ObjectTransformService.updateTransform(transform);
    if (!result.success) return result;
    set((state) => {
      const currentObject = state.sceneObjects[0] ?? createDefaultSceneObject();
      return { sceneObjects: [{ ...currentObject, position: vectorToTuple(result.transform.position), rotation: vectorToTuple(result.transform.rotation), scale: vectorToTuple(result.transform.scale) }] };
    });
    return result;
  },
  setTransformMode: (transformMode) => set({ transformMode }),
  setTransformSpace: (transformSpace) => set({ transformSpace }),
  resetObjectTransform: () => set((state) => {
    const currentObject = state.sceneObjects[0] ?? createDefaultSceneObject();
    const transform = ObjectTransformService.reset();
    return { sceneObjects: [{ ...currentObject, position: vectorToTuple(transform.position), rotation: vectorToTuple(transform.rotation), scale: vectorToTuple(transform.scale) }] };
  }),
}));

export const selectCurrentSceneObject = (state: ConfiguratorState): SceneObjectData => state.sceneObjects[0] ?? createDefaultSceneObject();

function updateTransformAxis(category: "position" | "rotation" | "scale", axis: TransformAxis, value: number, set: (updater: (state: ConfiguratorState) => Partial<ConfiguratorState>) => void): TransformUpdateResult {
  let result: TransformUpdateResult = { success: false, error: "Unable to update transform." };
  set((state) => {
    const currentObject = state.sceneObjects[0] ?? createDefaultSceneObject();
    const currentTransform = objectToTransform(currentObject);
    result = ObjectTransformService.updateAxis(currentTransform, category, axis, value);
    if (!result.success) return state;
    return { sceneObjects: [{ ...currentObject, position: vectorToTuple(result.transform.position), rotation: vectorToTuple(result.transform.rotation), scale: vectorToTuple(result.transform.scale) }] };
  });
  return result;
}

function objectToTransform(object: SceneObjectData): ObjectTransform {
  return { position: { x: object.position[0], y: object.position[1], z: object.position[2] }, rotation: { x: object.rotation[0], y: object.rotation[1], z: object.rotation[2] }, scale: { x: object.scale[0], y: object.scale[1], z: object.scale[2] } };
}

function vectorToTuple(vector: { x: number; y: number; z: number }): [number, number, number] {
  return [vector.x, vector.y, vector.z];
}
