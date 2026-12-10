import type { Priority, Status } from "./types";

export const STATUS_LABELS: Record<Status, string> = {
  todo: "To do",
  in_progress: "In progress",
  done: "Done",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export const PRIORITY_CLASSES: Record<Priority, string> = {
  low: "border-emerald-500/40 text-emerald-300",
  medium: "border-amber-500/40 text-amber-300",
  high: "border-red-500/40 text-red-300",
};

export const STATUS_CLASSES: Record<Status, string> = {
  todo: "border-slate-600 text-slate-300",
  in_progress: "border-sky-500/40 text-sky-300",
  done: "border-emerald-500/40 text-emerald-300",
};

export function todayIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isOverdue(dueDate: string | null, status: Status, today = todayIso()): boolean {
  return dueDate !== null && status !== "done" && dueDate < today;
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
