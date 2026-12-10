import { el, replaceChildren } from "../dom";
import { STATUS_LABELS } from "../format";
import type { Status, Summary } from "../types";

export function renderSummary(container: HTMLElement, summary: Summary): void {
  const card = (label: string, value: number, tone = "text-white") =>
    el(
      "div",
      { class: "card !p-4" },
      el("p", { class: "text-xs uppercase tracking-wide text-slate-400", text: label }),
      el("p", { class: `mt-1 text-2xl font-bold ${tone}`, text: String(value) }),
    );
  replaceChildren(
    container,
    card("Total", summary.total),
    ...(Object.keys(STATUS_LABELS) as Status[]).map((s) =>
      card(STATUS_LABELS[s], summary.by_status[s] ?? 0),
    ),
    card("Overdue", summary.overdue, summary.overdue > 0 ? "text-red-400" : "text-white"),
  );
}
