"use client";

import { useState } from "react";
import { Button, Menu, MenuItem } from "@mui/material";
import FolderOpenRoundedIcon from "@mui/icons-material/FolderOpenRounded";
import ImageRoundedIcon from "@mui/icons-material/ImageRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import ViewInArRoundedIcon from "@mui/icons-material/ViewInArRounded";

export function SceneFileActions({ fileInputRef, exportInProgress, onSaveJson, onOpenFile, onExportPng, onExportGlb }: Readonly<{
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  exportInProgress: boolean;
  onSaveJson: () => void;
  onOpenFile: (file: File | undefined) => void;
  onExportPng: () => void;
  onExportGlb: () => void;
}>) {
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const close = () => setAnchor(null);
  return <>
    <Button startIcon={<SaveRoundedIcon />} onClick={(event) => setAnchor(event.currentTarget)} color="inherit">Scene files</Button>
    <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={close}>
      <MenuItem disabled={exportInProgress} onClick={() => { onSaveJson(); close(); }}><SaveRoundedIcon fontSize="small" sx={{ mr: 1 }} />Save Scene (JSON)</MenuItem>
      <MenuItem disabled={exportInProgress} onClick={() => { fileInputRef.current?.click(); close(); }}><FolderOpenRoundedIcon fontSize="small" sx={{ mr: 1 }} />Open Scene (JSON)</MenuItem>
      <MenuItem disabled={exportInProgress} onClick={() => { onExportPng(); close(); }}><ImageRoundedIcon fontSize="small" sx={{ mr: 1 }} />Export Image (PNG)</MenuItem>
      <MenuItem disabled={exportInProgress} onClick={() => { onExportGlb(); close(); }}><ViewInArRoundedIcon fontSize="small" sx={{ mr: 1 }} />Export 3D Model (GLB)</MenuItem>
    </Menu>
    <input ref={fileInputRef} hidden type="file" accept=".json,application/json" onChange={(event) => { void onOpenFile(event.target.files?.[0]); event.target.value = ""; }} />
  </>;
}
