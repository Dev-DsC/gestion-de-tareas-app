import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiClient, ApiError } from "../api";
import { XSS, flush, makeTask } from "../test/helpers";
import type { TaskPage } from "../types";
import { mountApp } from "./appView";

const user = { id: 1, email: "me@example.com", created_at: "x" };
const summary = { total: 3, by_status: { todo: 1, in_progress: 1, done: 1 }, overdue: 2 };
const page = (over: Partial<TaskPage> = {}): TaskPage => ({
  items: [makeTask({ id: 1, title: XSS, description: XSS })],
  page: 1,
  per_page: 8,
  total: 1,
  pages: 1,
  ...over,
});

function makeApi(over: Partial<Record<keyof ApiClient, unknown>> = {}) {
  return {
    listTasks: vi.fn().mockResolvedValue(page()),
    summary: vi.fn().mockResolvedValue(summary),
    createTask: vi.fn().mockResolvedValue(makeTask()),
    updateTask: vi.fn().mockResolvedValue(makeTask()),
    deleteTask: vi.fn().mockResolvedValue(undefined),
    logout: vi.fn().mockResolvedValue(undefined),
    ...over,
  };
}

let root: HTMLElement;
beforeEach(() => {
  root = document.createElement("div");
  document.body.appendChild(root);
});
afterEach(() => root.remove());

const mount = (api: ReturnType<typeof makeApi>, onLoggedOut = vi.fn()) => {
  mountApp(root, api as unknown as ApiClient, user, onLoggedOut);
  return onLoggedOut;
};

describe("app view", () => {
  it("renders the summary and a hostile task title as inert text", async () => {
    mount(makeApi());
    await flush();
    expect(root.querySelector("img")).toBeNull();
    expect(root.textContent).toContain(XSS);
    expect(root.textContent).toContain("me@example.com");
    const cards = [...root.querySelectorAll("section[aria-label=Summary] p")].map((p) => p.textContent);
    expect(cards).toContain("Overdue");
    expect(cards).toContain("2");
  });

  it("shows the empty state", async () => {
    mount(makeApi({ listTasks: vi.fn().mockResolvedValue(page({ items: [], total: 0, pages: 0 })) }));
    await flush();
    expect(root.textContent).toContain("No tasks yet");
  });

  it("shows an error with retry when loading fails", async () => {
    const listTasks = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(500, "internal_error", "boom"))
      .mockResolvedValue(page());
    mount(makeApi({ listTasks }));
    await flush();
    expect(root.textContent).toContain("Could not load tasks");
    [...root.querySelectorAll("button")].find((b) => b.textContent === "Retry")!.click();
    await flush();
    expect(root.querySelector("li")).not.toBeNull();
  });

  it("paginates", async () => {
    const listTasks = vi.fn().mockResolvedValue(page({ page: 1, pages: 3, total: 20 }));
    mount(makeApi({ listTasks }));
    await flush();
    expect(root.querySelector("nav")!.textContent).toContain("Page 1 of 3");
    [...root.querySelectorAll("button")].find((b) => b.textContent === "Next")!.click();
    await flush();
    expect(listTasks).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }));
  });

  it("debounces search and resets to the first page", async () => {
    vi.useFakeTimers();
    const api = makeApi();
    mount(api);
    await vi.advanceTimersByTimeAsync(0);
    const search = root.querySelector<HTMLInputElement>("input[type=search]")!;
    search.value = "math";
    search.dispatchEvent(new Event("input"));
    search.value = "math exam";
    search.dispatchEvent(new Event("input"));
    expect(api.listTasks).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(350);
    expect(api.listTasks).toHaveBeenCalledTimes(2);
    expect(api.listTasks).toHaveBeenLastCalledWith(expect.objectContaining({ q: "math exam", page: 1 }));
    vi.useRealTimers();
  });

  it("applies select filters", async () => {
    const api = makeApi();
    mount(api);
    await flush();
    const status = [...root.querySelectorAll<HTMLSelectElement>("form[aria-label=Filters] select")].find((s) => s.previousElementSibling?.textContent === "Status")!;
    status.value = "done";
    status.dispatchEvent(new Event("change"));
    await flush();
    expect(api.listTasks).toHaveBeenLastCalledWith(expect.objectContaining({ status: "done" }));
  });

  it("creates a task from the form and refreshes", async () => {
    const api = makeApi();
    mount(api);
    await flush();
    const form = root.querySelector<HTMLFormElement>('form[aria-label="New task"]')!;
    form.querySelector<HTMLInputElement>("input[type=text]")!.value = "New one";
    form.dispatchEvent(new Event("submit", { cancelable: true }));
    await flush();
    expect(api.createTask).toHaveBeenCalledWith(expect.objectContaining({ title: "New one" }));
    expect(api.listTasks).toHaveBeenCalledTimes(2);
    expect(api.summary).toHaveBeenCalledTimes(2);
  });

  it("edits, changes status and deletes", async () => {
    const api = makeApi();
    mount(api);
    await flush();
    root.querySelector<HTMLButtonElement>('button[aria-label^="Edit"]')!.click();
    const editForm = root.querySelector<HTMLFormElement>('form[aria-label="Edit task"]')!;
    editForm.dispatchEvent(new Event("submit", { cancelable: true }));
    await flush();
    expect(api.updateTask).toHaveBeenCalledWith(1, expect.objectContaining({ title: XSS }));

    const select = root.querySelector<HTMLSelectElement>("li select")!;
    select.value = "done";
    select.dispatchEvent(new Event("change"));
    await flush();
    expect(api.updateTask).toHaveBeenLastCalledWith(1, { status: "done" });

    root.querySelector<HTMLButtonElement>('button[aria-label^="Delete"]')!.click();
    [...root.querySelectorAll("button")].find((b) => b.textContent === "Confirm delete")!.click();
    await flush();
    expect(api.deleteTask).toHaveBeenCalledWith(1);
  });

  it("reports delete failures", async () => {
    mount(makeApi({ deleteTask: vi.fn().mockRejectedValue(new Error("x")) }));
    await flush();
    root.querySelector<HTMLButtonElement>('button[aria-label^="Delete"]')!.click();
    [...root.querySelectorAll("button")].find((b) => b.textContent === "Confirm delete")!.click();
    await flush();
    expect(root.textContent).toContain("Could not delete the task");
  });

  it("logs out", async () => {
    const api = makeApi();
    const onLoggedOut = mount(api);
    await flush();
    [...root.querySelectorAll("button")].find((b) => b.textContent === "Log out")!.click();
    await flush();
    expect(api.logout).toHaveBeenCalled();
    expect(onLoggedOut).toHaveBeenCalled();
  });
});
