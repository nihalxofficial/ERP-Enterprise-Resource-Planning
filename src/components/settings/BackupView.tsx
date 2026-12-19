"use client";

import { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import {
  Input,
  Label,
  ListBox,
  Modal,
  Select,
  TextField,
  TimeField,
  type TimeValue,
} from "@heroui/react";
import { parseTime } from "@internationalized/date";
import {
  CheckCircle2,
  Clock,
  DatabaseBackup,
  Download,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import DeleteDialog from "@/components/ui/DeleteDialog";
import {
  deleteBackup,
  downloadBackup,
  restoreBackupById,
  restoreBackupFromJson,
  runBackup,
  updateBackupSchedule,
} from "@/lib/action/backups";
import { getErrorMessage } from "@/lib/core/errors";
import type {
  BackupFrequency,
  BackupScheduleConfig,
  BackupSummary,
  BackupsPageData,
} from "@/lib/api/backups";

const FREQUENCY_OPTIONS: Array<{ value: BackupFrequency; label: string }> = [
  { value: "off", label: "Off (manual only)" },
  { value: "daily", label: "Daily at selected time" },
  { value: "weekly", label: "Weekly (every 7 days at selected time)" },
];

const RETENTION_OPTIONS = [
  { value: "7", label: "Keep last 7 backups" },
  { value: "14", label: "Keep last 14 backups" },
  { value: "30", label: "Keep last 30 backups" },
];

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(iso: string | null, timeZone?: string): string {
  if (!iso) return "Never";
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      ...(timeZone ? { timeZone } : {}),
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function BackupView({
  initialData,
}: {
  initialData: BackupsPageData;
}) {
  const [backups, setBackups] = useState<BackupSummary[]>(initialData.backups);
  const [schedule, setSchedule] = useState<BackupScheduleConfig>(
    initialData.schedule,
  );
  const [frequency, setFrequency] = useState<BackupFrequency>(
    initialData.schedule.frequency,
  );
  const [retention, setRetention] = useState<string>(
    String(initialData.schedule.retention),
  );
  const initialTime = initialData.schedule.time || "00:00";
  const [time, setTime] = useState<TimeValue | null>(() =>
    parseTime(initialTime),
  );
  const [timeZone, setTimeZone] = useState<string>(
    initialData.schedule.timeZone || "Asia/Dhaka",
  );
  const [busy, setBusy] = useState<string | null>(null);

  const [pendingUpload, setPendingUpload] = useState<{
    fileName: string;
    content: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [downloadTarget, setDownloadTarget] = useState<BackupSummary | null>(
    null,
  );
  const [downloadPassword, setDownloadPassword] = useState("");
  const [downloading, setDownloading] = useState(false);

  const [confirmAction, setConfirmAction] = useState<
    | { type: "delete"; item: BackupSummary }
    | { type: "restore-id"; item: BackupSummary }
    | { type: "restore-file"; fileName: string; content: string }
    | null
  >(null);

  const handleRunBackup = async () => {
    setBusy("run");
    try {
      const created = await runBackup();
      const limit = Number(retention) || 14;
      setBackups((prev) => [created, ...prev].slice(0, limit));
      toast.success(
        `Backup created (${created.recordCount} records, ${formatBytes(created.size)}).`,
      );
    } catch (error) {
      toast.error(getErrorMessage(error, "Backup failed."));
    } finally {
      setBusy(null);
    }
  };

  const handleSaveSchedule = async () => {
    if (!time) {
      toast.error("Select a backup time.");
      return;
    }
    const timeText = `${String(time.hour).padStart(2, "0")}:${String(
      time.minute,
    ).padStart(2, "0")}`;

    setBusy("schedule");
    try {
      const updated = await updateBackupSchedule({
        frequency,
        retention: Number(retention) || 14,
        time: timeText,
      });
      setSchedule(updated);
      setTime(parseTime(updated.time));
      setTimeZone(updated.timeZone || "Asia/Dhaka");
      toast.success(
        updated.frequency === "off"
          ? "Auto-backup schedule saved."
          : `Auto-backup schedule saved for ${updated.time} (${updated.timeZone}).`,
      );
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not save schedule."));
    } finally {
      setBusy(null);
    }
  };

  const handleDownloadConfirm = async () => {
    if (!downloadTarget) return;
    if (!downloadPassword.trim()) {
      toast.error("Enter your account password.");
      return;
    }

    setDownloading(true);
    try {
      const data = await downloadBackup(downloadTarget.id, downloadPassword);
      const blob = new Blob([data.content], {
        type: "application/octet-stream",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = data.fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      toast.success(`Encrypted backup downloaded: ${data.fileName}`);
      setDownloadTarget(null);
      setDownloadPassword("");
    } catch (error) {
      toast.error(getErrorMessage(error, "Download failed."));
    } finally {
      setDownloading(false);
    }
  };

  const handleFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      if (!content.trim()) {
        toast.error("Backup file is empty.");
        return;
      }
      setPendingUpload({ fileName: file.name, content });
      setConfirmAction({
        type: "restore-file",
        fileName: file.name,
        content,
      });
    } catch {
      toast.error("Could not read backup file.");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleConfirm = async () => {
    if (!confirmAction) return;
    setBusy("confirm");
    try {
      if (confirmAction.type === "delete") {
        await deleteBackup(confirmAction.item.id);
        setBackups((prev) =>
          prev.filter((b) => b.id !== confirmAction.item.id),
        );
        toast.success("Backup deleted.");
      } else if (confirmAction.type === "restore-id") {
        const res = await restoreBackupById(confirmAction.item.id);
        toast.success(`Database restored (${res.restoredRecords} records).`);
      } else if (confirmAction.type === "restore-file") {
        const res = await restoreBackupFromJson(confirmAction.content);
        setPendingUpload(null);
        toast.success(`Database restored from file (${res.restoredRecords} records).`);
      }
      setConfirmAction(null);
    } catch (error) {
      toast.error(getErrorMessage(error, "Action failed."));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <DatabaseBackup className="h-4 w-4 text-indigo-600" />
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              Backup &amp; restore
            </h1>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Create real-time PostgreSQL snapshots, schedule automatic backups,
            download encrypted `.json.enc` files, or restore data.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.enc,application/json"
            onChange={handleFileSelected}
            className="hidden"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={busy !== null}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            Restore from file
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={busy !== null}
            onClick={handleRunBackup}
          >
            <DatabaseBackup className="h-3.5 w-3.5" />
            {busy === "run" ? "Backing up..." : "Run backup now"}
          </Button>
        </div>
      </div>

      {/* Auto Schedule Card */}
      <div className="soft-panel rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Automatic backup schedule
            </h2>
            <p className="text-[11px] text-slate-500">
              <Clock className="mr-1 inline h-3 w-3 text-slate-400" />
              Last scheduled run:{" "}
              {formatDate(schedule.lastScheduledAt, timeZone)}
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={busy !== null}
            onClick={handleSaveSchedule}
          >
            <Save />
            {busy === "schedule" ? "Saving..." : "Save schedule"}
          </Button>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Select
            fullWidth
            aria-label="Backup frequency"
            value={frequency}
            onChange={(val) => {
              if (val) setFrequency(String(val) as BackupFrequency);
            }}
          >
            <Label>Backup frequency</Label>
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                {FREQUENCY_OPTIONS.map((opt) => (
                  <ListBox.Item
                    key={opt.value}
                    id={opt.value}
                    textValue={opt.label}
                  >
                    {opt.label}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>

          <TimeField
            className="w-full"
            name="backupTime"
            hourCycle={12}
            value={time}
            onChange={setTime}
          >
            <Label>Backup time</Label>
            <TimeField.Group fullWidth>
              <TimeField.Input>
                {(segment) => <TimeField.Segment segment={segment} />}
              </TimeField.Input>
              <TimeField.Suffix>
                <Clock className="h-4 w-4 text-slate-400" />
              </TimeField.Suffix>
            </TimeField.Group>
          </TimeField>

          <Select
            fullWidth
            aria-label="Retention limit"
            value={retention}
            onChange={(val) => {
              if (val) setRetention(String(val));
            }}
          >
            <Label>Retention limit</Label>
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
              <ListBox>
                {RETENTION_OPTIONS.map((opt) => (
                  <ListBox.Item
                    key={opt.value}
                    id={opt.value}
                    textValue={opt.label}
                  >
                    {opt.label}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>

          <div className="flex items-end">
            <p className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
              Runs at the selected time in {timeZone}.
            </p>
          </div>
        </div>
      </div>

      {/* Backup History Table */}
      <div className="soft-panel overflow-hidden rounded-2xl">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900">Backup history</h2>
          <p className="text-[11px] text-slate-500">
            Stored compressed in PostgreSQL (`BackupLog`) so downloads and
            restores work across Localhost, Vercel, and ExonHost.
          </p>
        </div>

        {backups.length === 0 ? (
          <div className="px-5 py-12 text-center text-xs text-slate-500">
            No backups created yet. Click <strong>Run backup now</strong> to
            create your first snapshot.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">File</th>
                  <th className="px-4 py-3">Trigger</th>
                  <th className="px-4 py-3">Records</th>
                  <th className="px-4 py-3">Size</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {backups.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {item.fileName}
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-600">
                      {item.trigger}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-slate-600">
                      {item.recordCount.toLocaleString("en-US")}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-slate-600">
                      {formatBytes(item.size)}
                    </td>
                    <td className="px-4 py-3">
                      {item.status === "success" ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" />
                          Success
                        </span>
                      ) : (
                        <span
                          title={item.error ?? undefined}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700"
                        >
                          <XCircle className="h-3 w-3" />
                          Failed
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {item.hasPayload ? (
                          <>
                            <Button
                              type="button"
                              variant="info"
                              size="sm"
                              disabled={busy !== null}
                              onClick={() => {
                                setDownloadTarget(item);
                                setDownloadPassword("");
                              }}
                            >
                              <Download />
                              {busy === `download-${item.id}`
                                ? "..."
                                : "Download"}
                            </Button>
                            <Button
                              type="button"
                              variant="warningSoft"
                              size="sm"
                              disabled={busy !== null}
                              onClick={() =>
                                setConfirmAction({ type: "restore-id", item })
                              }
                            >
                              <RotateCcw />
                              Restore
                            </Button>
                          </>
                        ) : null}
                        <Button
                          type="button"
                          variant="dangerSoft"
                          size="sm"
                          aria-label={`Delete ${item.fileName}`}
                          disabled={busy !== null}
                          onClick={() =>
                            setConfirmAction({ type: "delete", item })
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <DeleteDialog
        open={confirmAction !== null}
        title={
          confirmAction?.type === "delete"
            ? "Delete backup snapshot?"
            : confirmAction?.type === "restore-id"
              ? `Restore "${confirmAction.item.fileName}"?`
              : `Restore from "${pendingUpload?.fileName ?? "file"}"?`
        }
        description={
          confirmAction?.type === "delete"
            ? "This permanently deletes the selected backup snapshot."
            : "This replaces current ERP tables (stores, expenses, settings, permissions, logs, employees) with the snapshot data. Active login sessions are cleared and must sign in again."
        }
        confirmLabel={
          confirmAction?.type === "delete" ? "Delete backup" : "Restore data"
        }
        busy={busy === "confirm"}
        onClose={() => {
          setConfirmAction(null);
          setPendingUpload(null);
        }}
        onConfirm={handleConfirm}
      />

      <Modal.Backdrop
        isOpen={downloadTarget !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setDownloadTarget(null);
            setDownloadPassword("");
          }
        }}
      >
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-[420px]">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>Download encrypted backup</Modal.Heading>
              <p className="text-[11px] text-slate-500">
                Enter your account password to download{" "}
                {downloadTarget?.fileName ?? "this backup"}. The file stays
                encrypted at rest.
              </p>
            </Modal.Header>
            <Modal.Body>
              <TextField
                isRequired
                name="backupPassword"
                value={downloadPassword}
                onChange={setDownloadPassword}
              >
                <Label>Account password</Label>
                <Input type="password" placeholder="Your login password" />
              </TextField>
            </Modal.Body>
            <Modal.Footer>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setDownloadTarget(null);
                  setDownloadPassword("");
                }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                disabled={downloading}
                onClick={handleDownloadConfirm}
              >
                {downloading ? "Downloading..." : "Download"}
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </div>
  );
}
