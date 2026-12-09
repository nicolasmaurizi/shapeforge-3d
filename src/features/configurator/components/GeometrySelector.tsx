"use client";

import { Box, Button, ButtonBase, Stack, Typography } from "@mui/material";
import CropSquareRoundedIcon from "@mui/icons-material/CropSquareRounded";
import CircleOutlinedIcon from "@mui/icons-material/CircleOutlined";
import ViewInArRoundedIcon from "@mui/icons-material/ViewInArRounded";
import ChangeHistoryRoundedIcon from "@mui/icons-material/ChangeHistoryRounded";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";
import { GeometryType } from "@/domain/entities/GeometryConfiguration";
import { useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";

const geometryOptions = [
  { type: GeometryType.Box, label: "Box", icon: CropSquareRoundedIcon },
  { type: GeometryType.Sphere, label: "Sphere", icon: CircleOutlinedIcon },
  { type: GeometryType.Cylinder, label: "Cylinder", icon: ViewInArRoundedIcon },
  { type: GeometryType.Cone, label: "Cone", icon: ChangeHistoryRoundedIcon },
];

export function GeometrySelector() {
  const activeGeometryType = useConfiguratorStore((state) => state.sceneObjects.find((object) => object.id === state.selectedObjectId)?.geometry.parameters.type);
  const changeGeometry = useConfiguratorStore((state) => state.changeGeometry);
  const resetGeometry = useConfiguratorStore((state) => state.resetGeometry);

  return (
    <Stack spacing={1.5}>
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 1 }}>
        {geometryOptions.map(({ type, label, icon: Icon }) => {
          const selected = activeGeometryType === type;
          return (
            <ButtonBase key={type} component="button" aria-label={`Use ${label} geometry`} aria-pressed={selected} onClick={() => changeGeometry(type)} sx={{ display: "block", width: "100%", textAlign: "left", borderRadius: 1.5 }}>
              <Box sx={{ p: 1.25, minHeight: 84, border: 1, borderColor: selected ? "primary.main" : "divider", borderRadius: 1.5, bgcolor: selected ? "action.selected" : "background.paper", transition: "border-color 160ms ease, background-color 160ms ease", "&:hover": { borderColor: "primary.main", bgcolor: "action.hover" } }}>
                <Icon color={selected ? "primary" : "inherit"} sx={{ mb: 0.5 }} />
                <Typography variant="caption" sx={{ display: "block", fontWeight: selected ? 700 : 500 }}>{label}</Typography>
              </Box>
            </ButtonBase>
          );
        })}
      </Box>
      <Button size="small" variant="outlined" startIcon={<RestartAltRoundedIcon />} onClick={resetGeometry}>Reset geometry</Button>
    </Stack>
  );
}
