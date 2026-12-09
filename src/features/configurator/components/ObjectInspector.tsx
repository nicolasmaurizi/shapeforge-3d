"use client";

import { Divider, Stack, Typography } from "@mui/material";
import { getGeometryParametersSummary } from "@/domain/entities/GeometryConfiguration";
import { getMaterialPresetLabel } from "@/domain/entities/MaterialConfiguration";
import { selectCurrentSceneObject, useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";

function PropertyRow({ label, value }: Readonly<{ label: string; value: string }>) {
  return <Stack direction="row" sx={{ justifyContent: "space-between", gap: 2 }}><Typography variant="caption" color="text.secondary">{label}</Typography><Typography variant="caption" sx={{ textAlign: "right" }}>{value}</Typography></Stack>;
}

export function ObjectInspector() {
  const sceneObject = useConfiguratorStore(selectCurrentSceneObject);
  const transformMode = useConfiguratorStore((state) => state.transformMode);
  const transformSpace = useConfiguratorStore((state) => state.transformSpace);
  if (!sceneObject) return <Typography variant="body2" color="text.secondary">No object selected.</Typography>;
  const parameters = getGeometryParametersSummary(sceneObject.geometry);

  return (
    <Stack spacing={1.25}>
      <PropertyRow label="Name" value={sceneObject.name} />
      <PropertyRow label="Geometry" value={sceneObject.geometry.name} />
      <PropertyRow label="Object ID" value={sceneObject.id} />
      <Divider />
      <Typography variant="caption" color="text.secondary">Current parameters</Typography>
      {parameters.map((parameter) => <Typography key={parameter} variant="caption">{parameter}</Typography>)}
      <Divider />
      <Typography variant="caption" color="text.secondary">Transform</Typography>
      <PropertyRow label="Position X/Y/Z" value={sceneObject.position.map((value) => value.toFixed(2)).join(" / ")} />
      <PropertyRow label="Rotation ° X/Y/Z" value={sceneObject.rotation.map((value) => value.toFixed(2)).join(" / ")} />
      <PropertyRow label="Scale X/Y/Z" value={sceneObject.scale.map((value) => value.toFixed(2)).join(" / ")} />
      <PropertyRow label="Mode" value={transformMode} />
      <PropertyRow label="Space" value={transformSpace} />
      <Typography variant="caption" color="text.secondary">Position Y is measured as an offset from the supported ground.</Typography>
      <Typography variant="caption" color="text.secondary">Position</Typography>
      <Typography variant="caption">({sceneObject.position.map((value) => value.toFixed(2)).join(", ")})</Typography>
      <Divider />
      <Typography variant="caption" color="text.secondary">Material</Typography>
      <PropertyRow label="Preset" value={getMaterialPresetLabel(sceneObject.material.preset)} />
      <PropertyRow label="Color" value={sceneObject.material.color} />
      <PropertyRow label="Metalness" value={sceneObject.material.metalness.toFixed(2)} />
      <PropertyRow label="Roughness" value={sceneObject.material.roughness.toFixed(2)} />
      <PropertyRow label="Opacity" value={sceneObject.material.opacity.toFixed(2)} />
      {sceneObject.material.transmission > 0 ? <PropertyRow label="Transmission" value={sceneObject.material.transmission.toFixed(2)} /> : null}
      <PropertyRow label="Texture" value={sceneObject.material.texture} />
      <PropertyRow label="Wireframe" value={sceneObject.material.wireframe ? "On" : "Off"} />
    </Stack>
  );
}
