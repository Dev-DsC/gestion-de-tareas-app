import { describe, expect, it, vi } from "vitest";
import { ApiClient, ApiError } from "../api";
import { flush } from "../test/helpers";
import { mountAuth } from "./authView";

const user = { id: 1, email: "a@example.com", created_at: "x" };

function setup(api: Partial<ApiClient>) {
  const root = document.createElement("div");
  document.body.appendChild(root);
  const onAuth = vi.fn();
  mountAuth(root, api as ApiClient, onAuth);
  const type = (label: string, value: string) => {
    const l = [...root.querySelectorAll("label")].find((x) => x.textContent === label)!;
    root.querySelector<HTMLInputElement>(`#${l.htmlFor}`)!.value = value;
  };
  const submit = async () => {
    root.querySelector("form")!.dispatchEvent(new Event("submit", { cancelable: true }));
    await flush();
  };
  return { root, onAuth, type, submit };
}

describe("auth view", () => {
  it("logs in and reports the user", async () => {
    const login = vi.fn().mockResolvedValue(user);
    const { onAuth, type, submit } = setup({ login });
    type("Email", "a@example.com");
    type("Password", "secret-password");
    await submit();
    expect(login).toHaveBeenCalledWith("a@example.com", "secret-password");
    expect(onAuth).toHaveBeenCalledWith(user);
  });

  it("shows a generic error for bad credentials", async () => {
    const login = vi.fn().mockRejectedValue(new ApiError(401, "invalid_credentials", "Invalid email or password"));
    const { root, submit } = setup({ login });
    await submit();
    expect(root.querySelector(".alert-error")!.textContent).toBe("Invalid email or password");
    expect(root.querySelector<HTMLButtonElement>("button[type=submit]")!.disabled).toBe(false);
  });

  it("switches to register and shows inline field errors", async () => {
    const register = vi
      .fn()
      .mockRejectedValue(new ApiError(422, "validation_error", "Request validation failed", { password: "String should have at least 10 characters" }));
    const { root, type, submit } = setup({ register });
    [...root.querySelectorAll("button")].find((b) => b.textContent === "Create one")!.click();
    expect(root.querySelector("h2")!.textContent).toBe("Create account");
    type("Email", "a@example.com");
    type("Password", "short");
    await submit();
    expect(register).toHaveBeenCalledWith("a@example.com", "short");
    expect(root.querySelector('[aria-invalid="true"]')).not.toBeNull();
    expect(root.textContent).toContain("at least 10 characters");
    expect(root.querySelector(".alert-error")!.hasAttribute("hidden")).toBe(true);
  });

  it("handles unexpected errors", async () => {
    const login = vi.fn().mockRejectedValue(new Error("boom"));
    const { root, submit } = setup({ login });
    await submit();
    expect(root.querySelector(".alert-error")!.textContent).toBe("Something went wrong. Try again.");
  });
});
