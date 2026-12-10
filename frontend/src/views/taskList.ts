import { el, replaceChildren } from "../dom";
import {
  PRIORITY_CLASSES,
  PRIORITY_LABELS,
  STATUS_CLASSES,
  STATUS_LABELS,
  formatDate,
  isOverdue,
} from "../format";
import type { Status, Task } from "../types";

export interface TaskCardHandlers {
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => Promise<void> | void;
  onStatusChange: (task: Task, status: Status) => Promise<void> | void;
}

export function renderTaskCard(task: Task, handlers: TaskCardHandlers, today?: string): HTMLElement {
  const overdue = isOverdue(task.due_date, task.status, today);

  const actions = el("div", { class: "flex flex-wrap items-center gap-2" });
  const renderActions = (confirming: boolean): void => {
    if (confirming) {
      const confirmButton = el("button", {
        class: "btn btn-danger btn-sm",
        text: "Confirm delete",
        attrs: { type: "button" },
        on: { click: () => void handlers.onDelete(task) },
      });
      replaceChildren(
        actions,
        confirmButton,
        el("button", {
          class: "btn btn-secondary btn-sm",
          text: "Cancel",
          attrs: { type: "button" },
          on: { click: () => renderActions(false) },
        }),
      );
      confirmButton.focus();
      return;
    }
    const statusSelect = el("select", {
      class: "input !w-auto !py-1 text-xs",
      attrs: { "aria-label": `Status of ${task.title}` },
      on: {
        change: () => void handlers.onStatusChange(task, statusSelect.value as Status),
      },
    });
    for (const s of Object.keys(STATUS_LABELS) as Status[]) {
      const opt = el("option", { text: STATUS_LABELS[s] });
      opt.value = s;
      statusSelect.appendChild(opt);
    }
    statusSelect.value = task.status;
    replaceChildren(
      actions,
      statusSelect,
      el("button", {
        class: "btn btn-secondary btn-sm",
        text: "Edit",
        attrs: { type: "button", "aria-label": `Edit ${task.title}` },
        on: { click: () => handlers.onEdit(task) },
      }),
      el("button", {
        class: "btn btn-secondary btn-sm",
        text: "Delete",
        attrs: { type: "button", "aria-label": `Delete ${task.title}` },
        on: { click: () => renderActions(true) },
      }),
    );
  };
  renderActions(false);

  const meta = el(
    "div",
    { class: "mt-2 flex flex-wrap items-center gap-2 text-xs" },
    el("span", { class: `badge ${STATUS_CLASSES[task.status]}`, text: STATUS_LABELS[task.status] }),
    el("span", {
      class: `badge ${PRIORITY_CLASSES[task.priority]}`,
      text: `${PRIORITY_LABELS[task.priority]} priority`,
    }),
    task.subject ? el("span", { class: "badge border-slate-600 text-slate-300", text: task.subject }) : null,
    task.due_date
      ? el("span", {
          class: overdue ? "font-medium text-red-400" : "text-slate-400",
          text: `${overdue ? "Overdue: " : "Due "}${formatDate(task.due_date)}`,
        })
      : null,
  );

  return el(
    "li",
    { class: "card" },
    el("h3", { class: "break-words text-base font-semibold text-white", text: task.title }),
    task.description
      ? el("p", { class: "mt-1 whitespace-pre-wrap break-words text-sm text-slate-300", text: task.description })
      : null,
    meta,
    el("div", { class: "mt-3" }, actions),
  );
}

export function renderTaskList(
  container: HTMLElement,
  tasks: Task[],
  handlers: TaskCardHandlers,
  emptyMessage = "No tasks match. Add one to get started.",
): void {
  if (tasks.length === 0) {
    replaceChildren(container, el("p", { class: "card text-sm text-slate-400", text: emptyMessage }));
    return;
  }
  replaceChildren(
    container,
    el("ul", { class: "space-y-3" }, ...tasks.map((t) => renderTaskCard(t, handlers))),
  );
}
