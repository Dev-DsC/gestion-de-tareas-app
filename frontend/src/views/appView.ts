import { ApiClient, ApiError } from "../api";
import { el, replaceChildren } from "../dom";
import { PRIORITY_LABELS, STATUS_LABELS } from "../format";
import type { Priority, SortField, Status, Task, TaskFilters, User } from "../types";
import { field, input, select } from "./fields";
import { renderSummary } from "./summary";
import { buildTaskForm } from "./taskForm";
import { renderTaskList } from "./taskList";

const SORT_OPTIONS: Array<[SortField, string]> = [
  ["-created_at", "Newest first"],
  ["created_at", "Oldest first"],
  ["due_date", "Due date (soonest)"],
  ["-due_date", "Due date (latest)"],
  ["-priority", "Priority (high first)"],
  ["priority", "Priority (low first)"],
  ["title", "Title (A-Z)"],
  ["-title", "Title (Z-A)"],
];

const PER_PAGE = 8;

export function mountApp(
  root: HTMLElement,
  api: ApiClient,
  user: User,
  onLoggedOut: () => void,
): void {
  const filters: TaskFilters = { sort: "-created_at", page: 1, per_page: PER_PAGE };
  let editing: Task | null = null;
  let searchTimer: ReturnType<typeof setTimeout> | undefined;

  const live = el("p", { class: "sr-only", attrs: { role: "status", "aria-live": "polite" } });
  const summaryBox = el("section", {
    class: "grid grid-cols-2 gap-3 sm:grid-cols-5",
    attrs: { "aria-label": "Summary" },
  });
  const formBox = el("div", { class: "card" });
  const listBox = el("div", { attrs: { "aria-live": "polite" } });
  const pager = el("nav", {
    class: "mt-4 flex items-center justify-between",
    attrs: { "aria-label": "Pagination" },
  });

  // Filters
  const search = field("Search", input("search", { placeholder: "Title, description or subject" }));
  const status = field(
    "Status",
    select([["", "All"], ...(Object.keys(STATUS_LABELS) as Status[]).map((s): [string, string] => [s, STATUS_LABELS[s]])]),
  );
  const priority = field(
    "Priority",
    select([["", "All"], ...(Object.keys(PRIORITY_LABELS) as Priority[]).map((p): [string, string] => [p, PRIORITY_LABELS[p]])]),
  );
  const subject = field("Subject", input("search", { placeholder: "Filter by subject" }));
  const sort = field("Sort by", select(SORT_OPTIONS, "-created_at"));
  const overdue = el("input", { attrs: { type: "checkbox", id: "overdue-only" } });

  const applyFilters = (): void => {
    filters.q = search.control.value.trim();
    filters.status = status.control.value as Status | "";
    filters.priority = priority.control.value as Priority | "";
    filters.subject = subject.control.value.trim();
    filters.sort = sort.control.value as SortField;
    filters.overdue = overdue.checked;
    filters.page = 1;
    void refreshList();
  };
  search.control.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(applyFilters, 300);
  });
  subject.control.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(applyFilters, 300);
  });
  for (const c of [status.control, priority.control, sort.control, overdue]) {
    c.addEventListener("change", applyFilters);
  }

  const filterBox = el(
    "form",
    {
      class: "card grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
      attrs: { "aria-label": "Filters", role: "search" },
      on: { submit: (e) => e.preventDefault() },
    },
    search.wrapper,
    status.wrapper,
    priority.wrapper,
    subject.wrapper,
    sort.wrapper,
    el(
      "div",
      { class: "flex items-end gap-2 pb-2" },
      overdue,
      el("label", { class: "text-sm text-slate-300", text: "Overdue only", attrs: { for: "overdue-only" } }),
    ),
  );

  const logoutButton = el("button", {
    class: "btn btn-secondary",
    text: "Log out",
    attrs: { type: "button" },
    on: {
      click: async () => {
        logoutButton.disabled = true;
        try {
          await api.logout();
        } finally {
          onLoggedOut();
        }
      },
    },
  });

  replaceChildren(
    root,
    el(
      "div",
      { class: "mx-auto max-w-6xl px-4 py-8" },
      el(
        "header",
        { class: "mb-6 flex flex-wrap items-center justify-between gap-3" },
        el("div", {}, el("h1", { class: "text-2xl font-bold text-white", text: "TaskCampus" }),
          el("p", { class: "text-sm text-slate-400", text: user.email })),
        logoutButton,
      ),
      live,
      el(
        "main",
        { class: "space-y-6", attrs: { id: "main", tabindex: -1 } },
        summaryBox,
        el(
          "div",
          { class: "grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]" },
          el("section", { attrs: { "aria-labelledby": "form-title" } },
            el("h2", { class: "sr-only", text: "Task form", attrs: { id: "form-title" } }), formBox),
          el("section", { class: "space-y-4", attrs: { "aria-labelledby": "list-title" } },
            el("h2", { class: "text-lg font-semibold", text: "Your tasks", attrs: { id: "list-title" } }),
            filterBox, listBox, pager),
        ),
      ),
    ),
  );

  function announce(message: string): void {
    live.textContent = message;
  }

  function showError(container: HTMLElement, message: string, retry: () => void): void {
    replaceChildren(
      container,
      el(
        "div",
        { class: "alert-error flex items-center justify-between gap-3", attrs: { role: "alert" } },
        el("span", { text: message }),
        el("button", { class: "btn btn-secondary btn-sm", text: "Retry", attrs: { type: "button" }, on: { click: retry } }),
      ),
    );
  }

  function renderForm(): void {
    const heading = el("h3", { class: "mb-3 text-lg font-semibold", text: editing ? "Edit task" : "New task" });
    const form = buildTaskForm({
      task: editing,
      onCancel: () => {
        editing = null;
        renderForm();
      },
      onSubmit: async (payload) => {
        if (editing) {
          await api.updateTask(editing.id, payload);
          announce("Task updated");
        } else {
          await api.createTask(payload);
          announce("Task created");
        }
        editing = null;
        renderForm();
        await Promise.all([refreshList(), refreshSummary()]);
      },
    });
    replaceChildren(formBox, heading, form);
  }

  async function refreshSummary(): Promise<void> {
    try {
      renderSummary(summaryBox, await api.summary());
    } catch (err) {
      if (!(err instanceof ApiError && err.status === 401)) {
        showError(summaryBox, "Could not load the summary.", () => void refreshSummary());
      }
    }
  }

  async function refreshList(): Promise<void> {
    listBox.setAttribute("aria-busy", "true");
    if (!listBox.firstChild) {
      replaceChildren(listBox, el("p", { class: "text-sm text-slate-400", text: "Loading tasks..." }));
    }
    try {
      const page = await api.listTasks(filters);
      if (page.items.length === 0 && page.total > 0 && (filters.page ?? 1) > 1) {
        filters.page = Math.max(1, page.pages);
        return refreshList();
      }
      const filtered = Boolean(filters.q || filters.status || filters.priority || filters.subject || filters.overdue);
      renderTaskList(
        listBox,
        page.items,
        {
          onEdit: (task) => {
            editing = task;
            renderForm();
            formBox.querySelector<HTMLElement>("input")?.focus();
          },
          onDelete: async (task) => {
            try {
              await api.deleteTask(task.id);
              announce("Task deleted");
              await Promise.all([refreshList(), refreshSummary()]);
            } catch {
              announce("Could not delete the task");
              showError(listBox, "Could not delete the task.", () => void refreshList());
            }
          },
          onStatusChange: async (task, next) => {
            try {
              await api.updateTask(task.id, { status: next });
              announce("Status updated");
              await Promise.all([refreshList(), refreshSummary()]);
            } catch {
              showError(listBox, "Could not update the status.", () => void refreshList());
            }
          },
        },
        filtered ? "No tasks match these filters." : "No tasks yet. Add your first one.",
      );
      renderPager(page.page, page.pages, page.total);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return;
      showError(listBox, "Could not load tasks.", () => void refreshList());
      replaceChildren(pager);
    } finally {
      listBox.removeAttribute("aria-busy");
    }
  }

  function renderPager(page: number, pages: number, total: number): void {
    if (pages <= 1) {
      replaceChildren(pager, el("p", { class: "text-sm text-slate-400", text: `${total} task${total === 1 ? "" : "s"}` }));
      return;
    }
    const go = (target: number) => () => {
      filters.page = target;
      void refreshList();
    };
    replaceChildren(
      pager,
      el("button", { class: "btn btn-secondary btn-sm", text: "Previous", attrs: { type: "button", disabled: page <= 1 }, on: { click: go(page - 1) } }),
      el("p", { class: "text-sm text-slate-400", text: `Page ${page} of ${pages} (${total} tasks)` }),
      el("button", { class: "btn btn-secondary btn-sm", text: "Next", attrs: { type: "button", disabled: page >= pages }, on: { click: go(page + 1) } }),
    );
  }

  renderForm();
  void refreshSummary();
  void refreshList();
}
