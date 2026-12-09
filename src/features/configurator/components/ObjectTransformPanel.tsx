"use client";

import { useEffect, useState } from "react";
import { Button, Divider, Stack, TextField, Typography } from "@mui/material";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";
import type { TransformAxis } from "@/domain/entities/ObjectTransform";
import { selectCurrentSceneObject, useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";

type TransformCategory = "position" | "rotation" | "scale";
type Drafts = Partial<Record<string, string>>;

const axes: TransformAxis[] = ["x", "y", "z"];
const labels: Record<TransformAxis, string> = { x: "X", y: "Y", z: "Z" };
const EMPTY_POSITION: [number, number, number] = [0, 0, 0];
const EMPTY_ROTATION: [number, number, number] = [0, 0, 0];
const EMPTY_SCALE: [number, number, number] = [1, 1, 1];

function formatValue(value: number, category: TransformCategory): string {
  return category === "rotation" ? String(Number(value.toFixed(2))) : category === "scale" ? String(Number(value.toFixed(2))) : String(Number(value.toFixed(2)));
}

export function ObjectTransformPanel() {
  const sceneObject = useConfiguratorStore(selectCurrentSceneObject);
  const updateObjectPosition = useConfiguratorStore((state) => state.updateObjectPosition);
  const updateObjectRotation = useConfiguratorStore((state) => state.updateObjectRotation);
  const updateObjectScale = useConfiguratorStore((state) => state.updateObjectScale);
  const resetObjectTransform = useConfiguratorStore((state) => state.resetObjectTransform);
  const position = sceneObject?.position ?? EMPTY_POSITION;
  const rotation = sceneObject?.rotation ?? EMPTY_ROTATION;
  const scale = sceneObject?.scale ?? EMPTY_SCALE;
  const [drafts, setDrafts] = useState<Drafts>({});
  const [errors, setErrors] = useState<Drafts>({});

  useEffect(() => {
    if (!sceneObject) return;
    const nextDrafts: Drafts = {};
    for (const category of ["position", "rotation", "scale"] as const) {
      const values = category === "position" ? position : category === "rotation" ? rotation : scale;
      axes.forEach((axis, index) => { nextDrafts[`${category}.${axis}`] = formatValue(values[index], category); });
    }
    // Synchronize temporary drafts after gizmo, geometry, or reset updates.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDrafts((current) => draftsEqual(current, nextDrafts) ? current : nextDrafts);
    setErrors((current) => Object.keys(current).length === 0 ? current : {});
  }, [sceneObject, position, rotation, scale]);

  const commit = (category: TransformCategory, axis: TransformAxis, rawValue: string) => {
    const key = `${category}.${axis}`;
    if (rawValue.trim() === "") {
      setErrors((current) => ({ ...current, [key]: "Value is required." }));
      return;
    }
    const numericValue = Number(rawValue);
    const result = category === "position" ? updateObjectPosition(axis, numericValue) : category === "rotation" ? updateObjectRotation(axis, numericValue) : updateObjectScale(axis, numericValue);
    if (!result.success) {
      setErrors((current) => ({ ...current, [key]: result.error }));
      return;
    }
    setErrors((current) => ({ ...current, [key]: undefined }));
    setDrafts((current) => ({ ...current, [key]: formatValue(result.normalizedValue ?? numericValue, category) }));
  };

  const renderCategory = (category: TransformCategory, title: string, values: [number, number, number]) => (
    <Stack spacing={1.25}>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>{title}</Typography>
      <Stack direction="row" spacing={0.75}>
        {axes.map((axis, index) => {
          const key = `${category}.${axis}`;
          const error = errors[key];
          const range = category === "position" ? { min: -20, max: 20, step: 0.1 } : category === "scale" ? { min: 0.1, max: 10, step: 0.1 } : { step: 1 };
          return <TextField key={axis} label={labels[axis]} aria-label={`${title} ${labels[axis]}`} value={drafts[key] ?? formatValue(values[index], category)} type="number" size="small" error={Boolean(error)} helperText={error ?? " "} onChange={(event) => { setDrafts((current) => ({ ...current, [key]: event.target.value })); setErrors((current) => ({ ...current, [key]: undefined })); }} onBlur={(event) => commit(category, axis, event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }} slotProps={{ htmlInput: range }} sx={{ minWidth: 0, flex: 1, "& .MuiFormHelperText-root": { mx: 0, fontSize: "0.6rem", whiteSpace: "nowrap" } }} />;
        })}
      </Stack>
    </Stack>
  );

  if (!sceneObject) return <Typography variant="body2" color="text.secondary">Select an object to edit transforms.</Typography>;
  return (
    <Stack spacing={1.5}>
      <Stack spacing={0.25}><Typography variant="subtitle2">Object transform</Typography><Typography variant="caption" color="text.secondary">Rotation uses degrees in XYZ order. Y position is an offset from the supported ground.</Typography></Stack>
      {renderCategory("position", "Position", sceneObject.position)}
      <Divider />
      {renderCategory("rotation", "Rotation (degrees)", sceneObject.rotation)}
      <Divider />
      {renderCategory("scale", "Scale", sceneObject.scale)}
      <Button size="small" variant="outlined" startIcon={<RestartAltRoundedIcon />} onClick={() => { resetObjectTransform(); setErrors({}); }}>Reset transform</Button>
    </Stack>
  );
}

function draftsEqual(left: Drafts, right: Drafts): boolean {
  const leftKeys = Object.keys(left);
  const rightKeys = Object.keys(right);
  return leftKeys.length === rightKeys.length && rightKeys.every((key) => left[key] === right[key]);
}
