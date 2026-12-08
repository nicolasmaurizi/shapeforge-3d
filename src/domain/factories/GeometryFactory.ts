import * as THREE from "three";
import { GeometryType } from "@/domain/entities/GeometryConfiguration";
import type { GeometryConfiguration } from "@/domain/entities/GeometryConfiguration";

export class GeometryFactory {
  public static create(configuration: GeometryConfiguration): THREE.BufferGeometry {
    const parameters = configuration.parameters;
    switch (parameters.type) {
      case GeometryType.Box:
        return new THREE.BoxGeometry(parameters.width, parameters.height, parameters.depth);
      case GeometryType.Sphere:
        return new THREE.SphereGeometry(parameters.radius, parameters.widthSegments, parameters.heightSegments);
      case GeometryType.Cylinder:
        return new THREE.CylinderGeometry(parameters.radiusTop, parameters.radiusBottom, parameters.height, parameters.radialSegments);
      case GeometryType.Cone:
        return new THREE.ConeGeometry(parameters.radius, parameters.height, parameters.radialSegments);
      default:
        throw new Error("Unsupported geometry type or configuration.");
    }
  }
}
