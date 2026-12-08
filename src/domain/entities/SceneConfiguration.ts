import { CameraConfiguration, DEFAULT_CAMERA_CONFIGURATION } from "./CameraConfiguration";

export interface SceneLightingConfiguration {
  ambientIntensity: number;
  keyIntensity: number;
  fillIntensity: number;
}

export class SceneConfiguration {
  public readonly background: { dark: string; light: string };
  public readonly gridVisible: boolean;
  public readonly axesVisible: boolean;
  public readonly lighting: SceneLightingConfiguration;
  public readonly camera: CameraConfiguration;

  public constructor({
    background = { dark: "#0b0f14", light: "#e9eef5" },
    gridVisible = true,
    axesVisible = false,
    lighting = { ambientIntensity: 0.5, keyIntensity: 2.4, fillIntensity: 0.7 },
    camera = DEFAULT_CAMERA_CONFIGURATION,
  }: Partial<SceneConfiguration> = {}) {
    this.background = { ...background };
    this.gridVisible = gridVisible;
    this.axesVisible = axesVisible;
    this.lighting = { ...lighting };
    this.camera = camera;
  }
}

export const DEFAULT_SCENE_CONFIGURATION = new SceneConfiguration();
