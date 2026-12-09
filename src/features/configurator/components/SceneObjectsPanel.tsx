"use client";
import { useState } from "react";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, List, ListItem, ListItemButton, ListItemText, Menu, MenuItem, Stack, TextField, Typography } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import ContentCopyRoundedIcon from "@mui/icons-material/ContentCopyRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";
import { MAX_SCENE_OBJECT_COUNT } from "@/domain/entities/SceneDocument";
import { GeometryType } from "@/domain/entities/GeometryConfiguration";
import { MAX_SCENE_OBJECT_NAME_LENGTH } from "@/domain/services/SceneObjectService";
import { useConfiguratorStore } from "@/features/configurator/store/useConfiguratorStore";

const options = [GeometryType.Box, GeometryType.Sphere, GeometryType.Cylinder, GeometryType.Cone];

export function SceneObjectsPanel() {
  const objects = useConfiguratorStore((state) => state.sceneObjects);
  const selectedId = useConfiguratorStore((state) => state.selectedObjectId);
  const selectObject = useConfiguratorStore((state) => state.selectObject);
  const addObject = useConfiguratorStore((state) => state.addObject);
  const duplicateObject = useConfiguratorStore((state) => state.duplicateObject);
  const deleteObject = useConfiguratorStore((state) => state.deleteObject);
  const renameObject = useConfiguratorStore((state) => state.renameObject);
  const resetScene = useConfiguratorStore((state) => state.resetScene);
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const [dialog, setDialog] = useState<"rename" | "delete" | "reset" | null>(null);
  const [draft, setDraft] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const target = objects.find((object) => object.id === selectedId);
  const addSceneObject = (type: GeometryType) => { if (addObject(type) === null) setActionError(`Scenes cannot contain more than ${MAX_SCENE_OBJECT_COUNT} objects.`); else setActionError(null); };
  const duplicateSceneObject = (id: string) => { if (duplicateObject(id) === null) setActionError(`Scenes cannot contain more than ${MAX_SCENE_OBJECT_COUNT} objects.`); else setActionError(null); };
  const openRename = (id: string) => { selectObject(id); const object = objects.find((item) => item.id === id); setDraft(object?.name ?? ""); setDialog("rename"); };
  const confirm = () => { if (dialog === "rename" && target) renameObject(target.id, draft); if (dialog === "delete" && target) deleteObject(target.id); if (dialog === "reset") resetScene(); setDialog(null); };
  return <Stack spacing={1}>
    <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}><Typography variant="subtitle2">Scene objects</Typography><Button size="small" startIcon={<AddRoundedIcon />} onClick={(event) => setAnchor(event.currentTarget)}>Add</Button></Stack>
    {actionError ? <Alert severity="warning" onClose={() => setActionError(null)}>{actionError}</Alert> : null}
    <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>{options.map((type) => <MenuItem key={type} onClick={() => { addSceneObject(type); setAnchor(null); }}>{type}</MenuItem>)}</Menu>
    {objects.length === 0 ? <Typography variant="caption" color="text.secondary">Scene is empty. Add an object to begin.</Typography> : <List dense disablePadding sx={{ maxHeight: { xs: 220, md: 320 }, overflowY: "auto" }}>{objects.map((object) => <ListItem key={object.id} disablePadding secondaryAction={<Stack direction="row"><IconButton aria-label={`Rename ${object.name}`} size="small" onClick={() => openRename(object.id)}><EditRoundedIcon fontSize="inherit" /></IconButton><IconButton aria-label={`Duplicate ${object.name}`} size="small" onClick={() => duplicateSceneObject(object.id)}><ContentCopyRoundedIcon fontSize="inherit" /></IconButton><IconButton aria-label={`Delete ${object.name}`} size="small" onClick={() => { selectObject(object.id); setDialog("delete"); }}><DeleteOutlineRoundedIcon fontSize="inherit" /></IconButton></Stack>}><ListItemButton selected={object.id === selectedId} onClick={() => selectObject(object.id)} sx={{ pr: 14 }}><ListItemText primary={object.name} secondary={object.geometry.name} /></ListItemButton></ListItem>)}</List>}
    <Button size="small" color="inherit" startIcon={<RestartAltRoundedIcon />} onClick={() => setDialog("reset")}>Reset scene</Button>
    <Dialog open={dialog !== null} onClose={() => setDialog(null)}><DialogTitle>{dialog === "rename" ? "Rename object" : dialog === "reset" ? "Reset scene?" : "Delete object?"}</DialogTitle><DialogContent>{dialog === "rename" ? <TextField autoFocus fullWidth label="Object name" value={draft} onChange={(event) => setDraft(event.target.value)} slotProps={{ htmlInput: { maxLength: MAX_SCENE_OBJECT_NAME_LENGTH } }} helperText={`1–${MAX_SCENE_OBJECT_NAME_LENGTH} characters`} /> : <Typography variant="body2">{dialog === "reset" ? "This removes all objects and restores the default Box." : `Remove ${target?.name ?? "this object"}?`}</Typography>}</DialogContent><DialogActions><Button onClick={() => setDialog(null)}>Cancel</Button><Button color={dialog === "delete" ? "error" : "primary"} onClick={confirm} disabled={dialog === "rename" && !draft.trim()}>Confirm</Button></DialogActions></Dialog>
  </Stack>;
}
