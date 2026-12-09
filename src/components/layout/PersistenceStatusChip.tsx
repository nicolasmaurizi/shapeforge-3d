"use client";

import { Chip, Tooltip } from "@mui/material";
import type { PersistenceStatus } from "@/features/configurator/store/useConfiguratorStore";

export function PersistenceStatusChip({ status, error }: Readonly<{ status: PersistenceStatus; error: string | null }>) {
  const label = status === "saving" ? "Saving…" : status === "saved" ? "Saved locally" : status === "storage-unavailable" ? "Storage unavailable" : status === "restore-failed" ? "Restore failed" : status === "save-failed" ? "Save failed" : "Restoring…";
  return <Tooltip title={error ?? "Local scene persistence status"}><Chip label={label} size="small" variant="outlined" color={status === "saved" ? "success" : status === "saving" ? "primary" : "warning"} /></Tooltip>;
}
