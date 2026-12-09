"use client";

import { useEffect, useMemo, useState } from "react";
import { Box, Button, FormHelperText, Slider, Stack, TextField, Typography } from "@mui/material";
import { getGeometryParameterDefinitions, getGeometryParameterValue, type GeometryParameterDefinition, type GeometryParameterKey } from "@/domain/entities/GeometryConfiguration";
import { selectCurrentSceneObject, useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";

type DraftValues = Partial<Record<GeometryParameterKey, string>>;
type ValidationErrors = Partial<Record<GeometryParameterKey, string>>;

function formatValue(value: number, numericType: GeometryParameterDefinition["numericType"]): string {
  return numericType === "integer" ? String(value) : String(Number(value.toFixed(2)));
}

export function GeometryDimensionsPanel() {
  const sceneObject = useConfiguratorStore(selectCurrentSceneObject);
  const updateGeometryParameter = useConfiguratorStore((state) => state.updateGeometryParameter);
  const resetGeometryParameters = useConfiguratorStore((state) => state.resetGeometryParameters);
  const definitions = useMemo(() => sceneObject ? getGeometryParameterDefinitions(sceneObject.geometry.parameters.type) : [], [sceneObject]);
  const [drafts, setDrafts] = useState<DraftValues>({});
  const [errors, setErrors] = useState<ValidationErrors>({});

  /* The draft form mirrors external Zustand changes after geometry switches and resets. */
  useEffect(() => {
    if (!sceneObject) return;
    const nextDrafts: DraftValues = {};
    for (const definition of definitions) {
      const value = getGeometryParameterValue(sceneObject.geometry, definition.key);
      if (value !== undefined) nextDrafts[definition.key] = formatValue(value, definition.numericType);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- synchronize local drafts with external scene state
    setDrafts(nextDrafts);
    setErrors({});
  }, [definitions, sceneObject]);

  const commitValue = (definition: GeometryParameterDefinition, rawValue: string) => {
    if (rawValue.trim() === "") {
      setErrors((current) => ({ ...current, [definition.key]: `${definition.label} is required.` }));
      return;
    }
    const result = updateGeometryParameter(definition.key, Number(rawValue));
    if (!result.success) {
      setErrors((current) => ({ ...current, [definition.key]: result.error }));
      return;
    }
    setErrors((current) => ({ ...current, [definition.key]: undefined }));
    setDrafts((current) => ({ ...current, [definition.key]: formatValue(result.normalizedValue, definition.numericType) }));
  };

  const handleSliderChange = (definition: GeometryParameterDefinition, value: number | number[]) => {
    const nextValue = Array.isArray(value) ? value[0] : value;
    const result = updateGeometryParameter(definition.key, nextValue);
    if (result.success) {
      setErrors((current) => ({ ...current, [definition.key]: undefined }));
      setDrafts((current) => ({ ...current, [definition.key]: formatValue(result.normalizedValue, definition.numericType) }));
    }
  };

  if (!sceneObject) return <Typography variant="body2" color="text.secondary">Select an object to edit dimensions.</Typography>;
  return (
    <Stack spacing={2}>
      <Box>
        <Typography variant="subtitle2">{sceneObject.name} dimensions</Typography>
        <Typography variant="caption" color="text.secondary">Adjust the active object parameters.</Typography>
      </Box>
      {definitions.map((definition) => {
        const currentValue = getGeometryParameterValue(sceneObject.geometry, definition.key) ?? definition.defaultValue;
        const draftValue = drafts[definition.key] ?? formatValue(currentValue, definition.numericType);
        const error = errors[definition.key];
        return (
          <Stack key={definition.key} spacing={0.75}>
            <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }}>{definition.label}</Typography>
              {definition.unit ? <Typography variant="caption" color="text.secondary">{definition.unit}</Typography> : null}
            </Stack>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
              <Slider aria-label={definition.label} value={currentValue} min={definition.min} max={definition.max} step={definition.step} onChange={(_, value) => handleSliderChange(definition, value)} size="small" sx={{ flex: 1 }} />
              <TextField aria-label={`${definition.label} value`} value={draftValue} type="number" size="small" error={Boolean(error)} onChange={(event) => { setDrafts((current) => ({ ...current, [definition.key]: event.target.value })); setErrors((current) => ({ ...current, [definition.key]: undefined })); }} onBlur={(event) => commitValue(definition, event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }} slotProps={{ htmlInput: { min: definition.min, max: definition.max, step: definition.step } }} sx={{ width: 92 }} />
            </Stack>
            <FormHelperText error={Boolean(error)} sx={{ minHeight: 18, mt: 0 }}>{error ?? `Range ${definition.min}–${definition.max}`}</FormHelperText>
          </Stack>
        );
      })}
      <Button size="small" variant="outlined" onClick={() => { resetGeometryParameters(); setErrors({}); }}>Reset dimensions</Button>
    </Stack>
  );
}
