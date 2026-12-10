import { describe, expect, it } from "vitest";
import { formatDate, isOverdue, todayIso } from "./format";

describe("format", () => {
  it("formats local dates without timezone drift", () => {
    expect(todayIso(new Date(2030, 0, 5))).toBe("2030-01-05");
    expect(formatDate("2030-01-05")).toBe("Jan 5, 2030");
    expect(formatDate("garbage")).toBe("garbage");
  });

  it("flags overdue tasks only when not done and past due", () => {
    expect(isOverdue("2030-01-01", "todo", "2030-01-02")).toBe(true);
    expect(isOverdue("2030-01-01", "in_progress", "2030-01-02")).toBe(true);
    expect(isOverdue("2030-01-01", "done", "2030-01-02")).toBe(false);
    expect(isOverdue("2030-01-02", "todo", "2030-01-02")).toBe(false);
    expect(isOverdue(null, "todo", "2030-01-02")).toBe(false);
  });
});
