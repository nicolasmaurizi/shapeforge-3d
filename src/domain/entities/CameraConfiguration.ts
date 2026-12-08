export interface CameraPosition {
  x: number;
  y: number;
  z: number;
}

export class CameraConfiguration {
  public readonly position: CameraPosition;
  public readonly target: CameraPosition;
  public readonly fieldOfView: number;
  public readonly near: number;
  public readonly far: number;

  public constructor({
    position = { x: 5, y: 4, z: 6 },
    target = { x: 0, y: 1, z: 0 },
    fieldOfView = 45,
    near = 0.1,
    far = 1000,
  }: Partial<CameraConfiguration> = {}) {
    if (fieldOfView <= 0 || fieldOfView >= 180) throw new Error("Camera field of view must be between 0 and 180 degrees.");
    if (near <= 0 || far <= near) throw new Error("Camera clipping planes are invalid.");
    this.position = { ...position };
    this.target = { ...target };
    this.fieldOfView = fieldOfView;
    this.near = near;
    this.far = far;
  }
}

export const DEFAULT_CAMERA_CONFIGURATION = new CameraConfiguration();
