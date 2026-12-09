"use client";

import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from "@mui/material";
import type { SceneDocument } from "@/domain/entities/SceneDocument";

export function ImportSceneDialog({ document, objectCount, onCancel, onConfirm }: Readonly<{ document: SceneDocument | null; objectCount: number; onCancel: () => void; onConfirm: () => void }>) {
  return <Dialog open={Boolean(document)} onClose={onCancel}><DialogTitle>Replace current scene?</DialogTitle><DialogContent><Typography variant="body2">Importing this file will replace the current {objectCount}-object scene.</Typography></DialogContent><DialogActions><Button onClick={onCancel}>Cancel</Button><Button onClick={onConfirm}>Import scene</Button></DialogActions></Dialog>;
}
