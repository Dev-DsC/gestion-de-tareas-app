import { describe, expect, it, vi } from "vitest";
import { ApiClient, ApiError, buildQuery } from "./api";
import { headerOf, jsonResponse, queueFetch } from "./test/helpers";

const user = { id: 1, email: "a@example.com", created_at: "2030-01-01T00:00:00Z" };

describe("ApiClient", () => {
  it("does not send a CSRF header or fetch a token for GET requests", async () => {
    const { impl, calls } = queueFetch(jsonResponse({ items: [], page: 1, per_page: 10, total: 0, pages: 0 }));
    await new ApiClient(impl).listTasks();
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe("/api/tasks");
    expect(headerOf(calls[0], "X-CSRFToken")).toBeUndefined();
    expect(calls[0]?.init.credentials).toBe("same-origin");
  });

  it("fetches a CSRF token once and sends it on state-changing requests", async () => {
    const { impl, calls } = queueFetch(
      jsonResponse({ csrf_token: "tok-1" }),
      jsonResponse({ id: 5 }, 201),
      jsonResponse({ id: 5 }),
    );
    const api = new ApiClient(impl);
    await api.createTask({ title: "x" } as never);
    await api.updateTask(5, { title: "y" });
    expect(calls.map((c) => c.url)).toEqual(["/api/auth/csrf", "/api/tasks", "/api/tasks/5"]);
    expect(headerOf(calls[1], "X-CSRFToken")).toBe("tok-1");
    expect(headerOf(calls[2], "X-CSRFToken")).toBe("tok-1");
    expect(calls[1]?.init.method).toBe("POST");
    expect(calls[2]?.init.method).toBe("PATCH");
    expect(headerOf(calls[1], "Content-Type")).toBe("application/json");
  });

  it("adopts the rotated token returned by login", async () => {
    const { impl, calls } = queueFetch(
      jsonResponse({ csrf_token: "old" }),
      jsonResponse({ user, csrf_token: "new" }),
      new Response(null, { status: 204 }),
    );
    const api = new ApiClient(impl);
    expect(await api.login("a@example.com", "pw")).toEqual(user);
    await api.deleteTask(3);
    expect(headerOf(calls[2], "X-CSRFToken")).toBe("new");
  });

  it("refreshes the token and retries once after a csrf_error", async () => {
    const { impl, calls } = queueFetch(
      jsonResponse({ csrf_token: "stale" }),
      jsonResponse({ error: { code: "csrf_error", message: "bad" } }, 403),
      jsonResponse({ csrf_token: "fresh" }),
      jsonResponse({ id: 1 }, 201),
    );
    await new ApiClient(impl).createTask({ title: "x" } as never);
    expect(headerOf(calls[3], "X-CSRFToken")).toBe("fresh");
    expect(calls).toHaveLength(4);
  });

  it("does not retry forever on repeated csrf errors", async () => {
    const bad = () => jsonResponse({ error: { code: "csrf_error", message: "bad" } }, 403);
    const { impl } = queueFetch(
      jsonResponse({ csrf_token: "a" }),
      bad(),
      jsonResponse({ csrf_token: "b" }),
      bad(),
    );
    await expect(new ApiClient(impl).createTask({ title: "x" } as never)).rejects.toMatchObject({
      code: "csrf_error",
    });
  });

  it("turns error bodies into ApiError with field details", async () => {
    const { impl } = queueFetch(
      jsonResponse({ csrf_token: "t" }),
      jsonResponse(
        { error: { code: "validation_error", message: "Request validation failed", details: { title: "Too short" } } },
        422,
      ),
    );
    const err = await new ApiClient(impl).createTask({ title: "" } as never).catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(422);
    expect(err.details).toEqual({ title: "Too short" });
  });

  it("handles non-JSON error responses", async () => {
    const { impl } = queueFetch(new Response("<html>bad gateway</html>", { status: 502 }));
    await expect(new ApiClient(impl).summary()).rejects.toMatchObject({
      status: 502,
      code: "http_error",
      message: "Request failed (502)",
    });
  });

  it("reports network failures as ApiError", async () => {
    const { impl } = queueFetch(new TypeError("Failed to fetch"));
    await expect(new ApiClient(impl).summary()).rejects.toMatchObject({ code: "network_error", status: 0 });
  });

  it("me() returns null when not authenticated", async () => {
    const { impl } = queueFetch(jsonResponse({ error: { code: "unauthorized", message: "no" } }, 401));
    expect(await new ApiClient(impl).me()).toBeNull();
  });

  it("me() returns the user and rethrows other errors", async () => {
    const ok = queueFetch(jsonResponse({ user }));
    expect(await new ApiClient(ok.impl).me()).toEqual(user);
    const down = queueFetch(jsonResponse({}, 500));
    await expect(new ApiClient(down.impl).me()).rejects.toMatchObject({ status: 500 });
  });

  it("notifies on 401 outside the auth endpoints only", async () => {
    const unauthorized = () => jsonResponse({ error: { code: "unauthorized", message: "no" } }, 401);
    const { impl } = queueFetch(unauthorized(), unauthorized());
    const api = new ApiClient(impl);
    const spy = vi.fn();
    api.onUnauthorized = spy;
    await api.summary().catch(() => undefined);
    expect(spy).toHaveBeenCalledTimes(1);
    await api.me();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("register and logout hit the right endpoints", async () => {
    const { impl, calls } = queueFetch(
      jsonResponse({ csrf_token: "t" }),
      jsonResponse({ user, csrf_token: "t2" }, 201),
      jsonResponse({ csrf_token: "t3" }),
    );
    const api = new ApiClient(impl);
    await api.register("a@example.com", "long-enough-password");
    await api.logout();
    expect(calls.map((c) => c.url)).toEqual(["/api/auth/csrf", "/api/auth/register", "/api/auth/logout"]);
    expect(JSON.parse(String(calls[1]?.init.body))).toEqual({ email: "a@example.com", password: "long-enough-password" });
  });
});

describe("buildQuery", () => {
  it("skips empty, undefined and false values", () => {
    expect(buildQuery({ q: "", status: "", subject: undefined, overdue: false, page: 1 })).toBe("?page=1");
    expect(buildQuery({})).toBe("");
  });

  it("encodes values", () => {
    expect(buildQuery({ q: "a&b=c", overdue: true })).toBe("?q=a%26b%3Dc&overdue=true");
  });
});
