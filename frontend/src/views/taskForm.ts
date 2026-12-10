import { ApiError } from "../api";
import { el } from "../dom";
import { PRIORITY_LABELS, STATUS_LABELS } from "../format";
import type { Priority, Status, Task, TaskInput } from "../types";
import { field, input, select } from "./fields";

export interface TaskFormOptions {
  task: Task | null;
  onSubmit: (input: TaskInput) => Promise<void>;
  onCancel: () => void;
}

export function buildTaskForm({ task, onSubmit, onCancel }: TaskFormOptions): HTMLFormElement {
  const title = field("Title", input("text", { maxlength: 200, required: "" }));
  const description = field("Description", el("textarea", { attrs: { rows: 3, maxlength: 2000 } }));
  const subject = field("Subject", input("text", { maxlength: 100 }));
  const dueDate = field("Due date", input("date"));
  const priority = field(
    "Priority",
    select(
      (Object.keys(PRIORITY_LABELS) as Priority[]).map((p) => [p, PRIORITY_LABELS[p]]),
      "medium",
    ),
  );
  const status = field(
    "Status",
    select(
      (Object.keys(STATUS_LABELS) as Status[]).map((s) => [s, STATUS_LABELS[s]]),
      "todo",
    ),
  );

  if (task) {
    title.control.value = task.title;
    description.control.value = task.description;
    subject.control.value = task.subject;
    dueDate.control.value = task.due_date ?? "";
    priority.control.value = task.priority;
    status.control.value = task.status;
  }

  const fields = { title, description, subject, due_date: dueDate, priority, status };
  const formError = el("div", { class: "alert-error", attrs: { role: "alert" } });
  formError.hidden = true;
  const submit = el("button", {
    class: "btn btn-primary",
    text: task ? "Save changes" : "Add task",
    attrs: { type: "submit" },
  });
  const cancel = el("button", {
    class: "btn btn-secondary",
    text: task ? "Cancel" : "Clear",
    attrs: { type: "button" },
    on: { click: () => onCancel() },
  });

  const form = el(
    "form",
    { class: "space-y-3", attrs: { novalidate: true, "aria-label": task ? "Edit task" : "New task" } },
    formError,
    title.wrapper,
    description.wrapper,
    el("div", { class: "grid gap-3 sm:grid-cols-2" }, subject.wrapper, dueDate.wrapper),
    el("div", { class: "grid gap-3 sm:grid-cols-2" }, priority.wrapper, status.wrapper),
    el("div", { class: "flex gap-2 pt-1" }, submit, cancel),
  );

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    for (const f of Object.values(fields)) f.setError(undefined);
    formError.hidden = true;
    submit.disabled = true;
    const payload: TaskInput = {
      title: title.control.value,
      description: description.control.value,
      subject: subject.control.value,
      due_date: dueDate.control.value || null,
      priority: priority.control.value as Priority,
      status: status.control.value as Status,
    };
    try {
      await onSubmit(payload);
    } catch (err) {
      if (err instanceof ApiError) {
        let shown = false;
        for (const [name, message] of Object.entries(err.details)) {
          const target = fields[name as keyof typeof fields];
          if (target) {
            target.setError(message);
            shown = true;
          }
        }
        if (!shown) {
          formError.textContent = err.message;
          formError.hidden = false;
        }
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      } else {
        formError.textContent = "Something went wrong. Try again.";
        formError.hidden = false;
      }
    } finally {
      submit.disabled = false;
    }
  });

  return form;
}
