import { describe, expect, it, vi } from "vitest";
import { XSS, makeTask } from "../test/helpers";
import { renderTaskCard, renderTaskList } from "./taskList";

const handlers = () => ({ onEdit: vi.fn(), onDelete: vi.fn(), onStatusChange: vi.fn() });

describe("task rendering", () => {
  it("renders hostile user content as text, not HTML", () => {
    const task = makeTask({ title: XSS, description: XSS, subject: XSS });
    const card = renderTaskCard(task, handlers());
    document.body.appendChild(card);
    expect(card.querySelector("img")).toBeNull();
    expect(card.querySelector("script")).toBeNull();
    expect(card.querySelector("h3")?.textContent).toBe(XSS);
    expect(card.textContent).toContain(XSS);
    expect(card.innerHTML).toContain("&lt;img");
    card.remove();
  });

  it("shows an overdue label", () => {
    const card = renderTaskCard(makeTask({ due_date: "2000-01-01" }), handlers(), "2030-01-01");
    expect(card.textContent).toContain("Overdue: Jan 1, 2000");
    const ok = renderTaskCard(makeTask({ due_date: "2031-01-01" }), handlers(), "2030-01-01");
    expect(ok.textContent).toContain("Due Jan 1, 2031");
  });

  it("wires edit, status change and a two-step delete", () => {
    const h = handlers();
    const task = makeTask({ title: "Essay" });
    const card = renderTaskCard(task, h);
    card.querySelector<HTMLButtonElement>('button[aria-label="Edit Essay"]')?.click();
    expect(h.onEdit).toHaveBeenCalledWith(task);

    const select = card.querySelector<HTMLSelectElement>("select");
    select!.value = "done";
    select!.dispatchEvent(new Event("change"));
    expect(h.onStatusChange).toHaveBeenCalledWith(task, "done");

    card.querySelector<HTMLButtonElement>('button[aria-label="Delete Essay"]')?.click();
    expect(h.onDelete).not.toHaveBeenCalled();
    const buttons = [...card.querySelectorAll("button")];
    buttons.find((b) => b.textContent === "Confirm delete")?.click();
    expect(h.onDelete).toHaveBeenCalledWith(task);
  });

  it("can cancel a pending delete", () => {
    const h = handlers();
    const card = renderTaskCard(makeTask({ title: "Essay" }), h);
    card.querySelector<HTMLButtonElement>('button[aria-label="Delete Essay"]')?.click();
    [...card.querySelectorAll("button")].find((b) => b.textContent === "Cancel")?.click();
    expect(card.querySelector('button[aria-label="Edit Essay"]')).not.toBeNull();
    expect(h.onDelete).not.toHaveBeenCalled();
  });

  it("renders an empty state and a list", () => {
    const box = document.createElement("div");
    renderTaskList(box, [], handlers(), "Nothing here");
    expect(box.textContent).toBe("Nothing here");
    renderTaskList(box, [makeTask({ id: 1 }), makeTask({ id: 2, title: "B" })], handlers());
    expect(box.querySelectorAll("li")).toHaveLength(2);
  });
});
