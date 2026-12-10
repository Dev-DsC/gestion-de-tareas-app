import { describe, expect, it, vi } from "vitest";
import { ApiError } from "../api";
import { flush, makeTask } from "../test/helpers";
import { buildTaskForm } from "./taskForm";

function fill(form: HTMLFormElement, label: string, value: string): void {
  const labelEl = [...form.querySelectorAll("label")].find((l) => l.textContent === label)!;
  const control = form.querySelector<HTMLInputElement>(`#${labelEl.htmlFor}`)!;
  control.value = value;
}

describe("task form", () => {
  it("submits a typed payload, sending null for an empty due date", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const form = buildTaskForm({ task: null, onSubmit, onCancel: vi.fn() });
    fill(form, "Title", "Read chapter");
    fill(form, "Priority", "high");
    form.dispatchEvent(new Event("submit", { cancelable: true }));
    await flush();
    expect(onSubmit).toHaveBeenCalledWith({
      title: "Read chapter",
      description: "",
      subject: "",
      due_date: null,
      priority: "high",
      status: "todo",
    });
  });

  it("pre-fills when editing", () => {
    const form = buildTaskForm({
      task: makeTask({ title: "Old", due_date: "2030-02-01", status: "done" }),
      onSubmit: vi.fn(),
      onCancel: vi.fn(),
    });
    expect(form.querySelector<HTMLInputElement>("input[type=date]")!.value).toBe("2030-02-01");
    expect(form.getAttribute("aria-label")).toBe("Edit task");
    expect(form.textContent).toContain("Save changes");
  });

  it("shows API validation errors inline next to the fields", async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValue(new ApiError(422, "validation_error", "Request validation failed", { title: "String should have at least 1 character" }));
    const form = buildTaskForm({ task: null, onSubmit, onCancel: vi.fn() });
    document.body.appendChild(form);
    form.dispatchEvent(new Event("submit", { cancelable: true }));
    await flush();
    const titleInput = form.querySelector<HTMLInputElement>('[aria-invalid="true"]')!;
    expect(titleInput).not.toBeNull();
    const errorId = titleInput.getAttribute("aria-describedby")!;
    expect(form.querySelector(`#${errorId}`)!.textContent).toBe("String should have at least 1 character");
    expect(document.activeElement).toBe(titleInput);
    form.remove();
  });

  it("shows a general error for non-field failures and clears errors on resubmit", async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(0, "network_error", "Cannot reach the server."))
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValueOnce(undefined);
    const form = buildTaskForm({ task: null, onSubmit, onCancel: vi.fn() });
    const alert = form.querySelector<HTMLElement>(".alert-error")!;
    form.dispatchEvent(new Event("submit", { cancelable: true }));
    await flush();
    expect(alert.hidden).toBe(false);
    expect(alert.textContent).toBe("Cannot reach the server.");
    form.dispatchEvent(new Event("submit", { cancelable: true }));
    await flush();
    expect(alert.textContent).toBe("Something went wrong. Try again.");
    form.dispatchEvent(new Event("submit", { cancelable: true }));
    await flush();
    expect(alert.hidden).toBe(true);
  });

  it("calls onCancel", () => {
    const onCancel = vi.fn();
    const form = buildTaskForm({ task: null, onSubmit: vi.fn(), onCancel });
    [...form.querySelectorAll("button")].find((b) => b.textContent === "Clear")!.click();
    expect(onCancel).toHaveBeenCalled();
  });
});
