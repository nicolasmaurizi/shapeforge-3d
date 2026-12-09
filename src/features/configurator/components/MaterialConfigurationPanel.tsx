"use client";

import { useEffect, useState } from "react";
import { Box, Button, ButtonBase, Divider, FormControlLabel, FormHelperText, Slider, Stack, Switch, TextField, Typography } from "@mui/material";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import BlurOnRoundedIcon from "@mui/icons-material/BlurOnRounded";
import DiamondRoundedIcon from "@mui/icons-material/DiamondRounded";
import WaterDropRoundedIcon from "@mui/icons-material/WaterDropRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";
import { getMaterialPresetLabel, MaterialPreset, TexturePreset } from "@/domain/entities/MaterialConfiguration";
import { selectCurrentSceneObject, useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";

const presetOptions = [
  { preset: MaterialPreset.Matte, icon: BlurOnRoundedIcon },
  { preset: MaterialPreset.Metallic, icon: AutoAwesomeRoundedIcon },
  { preset: MaterialPreset.Glossy, icon: DiamondRoundedIcon },
  { preset: MaterialPreset.Glass, icon: WaterDropRoundedIcon },
  { preset: MaterialPreset.Custom, icon: TuneRoundedIcon },
];

const textureOptions = [TexturePreset.None, TexturePreset.Wood, TexturePreset.Metal, TexturePreset.Stone];

export function MaterialConfigurationPanel() {
  const sceneObject = useConfiguratorStore(selectCurrentSceneObject);
  const setMaterialPreset = useConfiguratorStore((state) => state.setMaterialPreset);
  const updateMaterialProperty = useConfiguratorStore((state) => state.updateMaterialProperty);
  const setMaterialColor = useConfiguratorStore((state) => state.setMaterialColor);
  const setMaterialTexture = useConfiguratorStore((state) => state.setMaterialTexture);
  const toggleWireframe = useConfiguratorStore((state) => state.toggleWireframe);
  const resetMaterial = useConfiguratorStore((state) => state.resetMaterial);
  const [colorDraft, setColorDraft] = useState(sceneObject?.material.color ?? "#4C9DFF");
  const [colorError, setColorError] = useState<string | undefined>();

  useEffect(() => {
    // Synchronize the temporary text draft after presets or external material updates.
    if (!sceneObject) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setColorDraft(sceneObject.material.color);
    setColorError(undefined);
  }, [sceneObject?.material.color, sceneObject]);

  if (!sceneObject) return <Typography variant="body2" color="text.secondary">Select an object to edit materials.</Typography>;

  const commitColor = (value: string) => {
    const result = setMaterialColor(value);
    if (!result.success) {
      setColorError(result.error);
      return;
    }
    setColorDraft(String(result.normalizedValue));
    setColorError(undefined);
  };

  const handlePropertyChange = (key: "metalness" | "roughness" | "opacity" | "transmission", value: number | number[]) => {
    const numericValue = Array.isArray(value) ? value[0] : value;
    updateMaterialProperty(key, numericValue);
  };

  const renderSlider = (key: "metalness" | "roughness" | "opacity" | "transmission", label: string, value: number) => (
    <Stack spacing={0.5} key={key}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="caption" sx={{ fontWeight: 600 }}>{label}</Typography>
        <Typography variant="caption" color="text.secondary">{value.toFixed(2)}</Typography>
      </Stack>
      <Slider aria-label={label} value={value} min={0} max={1} step={0.01} size="small" onChange={(_, nextValue) => handlePropertyChange(key, nextValue)} />
    </Stack>
  );

  return (
    <Stack spacing={1.75}>
      <Box>
        <Typography variant="subtitle2">Material preset</Typography>
        <Typography variant="caption" color="text.secondary">Choose a starting PBR response.</Typography>
      </Box>
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 1 }}>
        {presetOptions.map(({ preset, icon: Icon }) => {
          const selected = sceneObject.material.preset === preset;
          return <ButtonBase key={preset} component="button" aria-label={`Use ${getMaterialPresetLabel(preset)} material`} aria-pressed={selected} onClick={() => setMaterialPreset(preset)} sx={{ display: "block", width: "100%", textAlign: "left", borderRadius: 1.5 }}><Box sx={{ p: 1, border: 1, borderColor: selected ? "primary.main" : "divider", borderRadius: 1.5, bgcolor: selected ? "action.selected" : "background.paper", "&:hover": { borderColor: "primary.main", bgcolor: "action.hover" } }}><Icon color={selected ? "primary" : "inherit"} fontSize="small" /><Typography variant="caption" sx={{ display: "block", mt: 0.5 }}>{getMaterialPresetLabel(preset)}</Typography></Box></ButtonBase>;
        })}
      </Box>
      <Divider />
      <Stack spacing={1}>
        <Typography variant="caption" sx={{ fontWeight: 600 }}>Color</Typography>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <label aria-label="Choose material color" style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
            <input type="color" value={sceneObject.material.color} onChange={(event) => commitColor(event.target.value)} style={{ width: 42, height: 34, padding: 2, border: "1px solid #536273", borderRadius: 6, background: "transparent", cursor: "pointer" }} />
            <Typography variant="caption" color="text.secondary">Native picker</Typography>
          </label>
          <TextField aria-label="Hex color" label="Hex" value={colorDraft} error={Boolean(colorError)} size="small" onChange={(event) => { setColorDraft(event.target.value); setColorError(undefined); }} onBlur={(event) => commitColor(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }} sx={{ width: 118 }} />
        </Stack>
        <FormHelperText error={Boolean(colorError)} sx={{ minHeight: 18, mt: 0 }}>{colorError ?? "Six-digit hexadecimal color"}</FormHelperText>
      </Stack>
      {renderSlider("metalness", "Metalness", sceneObject.material.metalness)}
      {renderSlider("roughness", "Roughness", sceneObject.material.roughness)}
      {renderSlider("opacity", "Opacity", sceneObject.material.opacity)}
      {sceneObject.material.preset === MaterialPreset.Glass || sceneObject.material.transmission > 0 ? renderSlider("transmission", "Transmission", sceneObject.material.transmission) : null}
      <Divider />
      <Box>
        <Typography variant="caption" sx={{ fontWeight: 600 }}>Texture preset</Typography>
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 0.75, mt: 0.75 }}>
          {textureOptions.map((texture) => { const selected = sceneObject.material.texture === texture; return <ButtonBase key={texture} component="button" aria-label={`Use ${texture} texture`} aria-pressed={selected} onClick={() => setMaterialTexture(texture)} sx={{ display: "block", borderRadius: 1 }}><Box sx={{ p: 0.75, border: 1, borderColor: selected ? "primary.main" : "divider", borderRadius: 1, bgcolor: selected ? "action.selected" : "background.paper" }}><Typography variant="caption" sx={{ fontSize: "0.65rem" }}>{texture}</Typography></Box></ButtonBase>; })}
        </Box>
      </Box>
      <FormControlLabel control={<Switch size="small" checked={sceneObject.material.wireframe} onChange={(event) => toggleWireframe(event.target.checked)} />} label={<Typography variant="caption">Wireframe</Typography>} />
      <Button size="small" variant="outlined" startIcon={<RestartAltRoundedIcon />} onClick={resetMaterial}>Reset material</Button>
    </Stack>
  );
}
