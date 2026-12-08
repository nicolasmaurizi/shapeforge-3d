"use client";

import { Divider, Stack, Typography } from "@mui/material";
import { getGeometryParametersSummary } from "@/domain/entities/GeometryConfiguration";
import { selectCurrentSceneObject, useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";

function PropertyRow({ label, value }: Readonly<{ label: string; value: string }>) {
  return <Stack direction="row" sx={{ justifyContent: "space-between", gap: 2 }}><Typography variant="caption" color="text.secondary">{label}</Typography><Typography variant="caption" sx={{ textAlign: "right" }}>{value}</Typography></Stack>;
}

export function ObjectInspector() {
  const sceneObject = useConfiguratorStore(selectCurrentSceneObject);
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
      <Typography variant="caption" color="text.secondary">Position</Typography>
      <Typography variant="caption">({sceneObject.position.map((value) => value.toFixed(2)).join(", ")})</Typography>
    </Stack>
  );
}
