import type { Summary, Task, TaskFilters, TaskInput, TaskPage, User } from "./types";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Method = "GET" | "POST" | "PATCH" | "DELETE";

interface ErrorBody {
  error?: { code?: string; message?: string; details?: Record<string, string> };
}

export class ApiClient {
  private csrfToken: string | null = null;
  onUnauthorized: (() => void) | null = null;

  constructor(
    private readonly fetchImpl: typeof fetch = (...args) => fetch(...args),
    private readonly base = "/api",
  ) {}

  private async ensureCsrf(force = false): Promise<string> {
    if (force || this.csrfToken === null) {
      const data = await this.send<{ csrf_token: string }>("GET", "/auth/csrf");
      this.csrfToken = data.csrf_token;
    }
    return this.csrfToken as string;
  }

  private async send<T>(method: Method, path: string, body?: unknown, csrf?: string): Promise<T> {
    const headers: Record<string, string> = { Accept: "application/json" };
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (csrf) headers["X-CSRFToken"] = csrf;

    let response: Response;
    try {
      response = await this.fetchImpl(`${this.base}${path}`, {
        method,
        headers,
        credentials: "same-origin",
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new ApiError(0, "network_error", "Cannot reach the server. Check your connection.");
    }

    if (response.status === 204) return undefined as T;

    let data: unknown = null;
    try {
      data = await response.json();
    } catch {
      /* non-JSON body */
    }

    if (!response.ok) {
      const err = (data as ErrorBody | null)?.error;
      throw new ApiError(
        response.status,
        err?.code ?? "http_error",
        err?.message ?? `Request failed (${response.status})`,
        err?.details ?? {},
      );
    }
    return data as T;
  }

  private async request<T>(method: Method, path: string, body?: unknown): Promise<T> {
    const needsCsrf = method !== "GET";
    try {
      const token = needsCsrf ? await this.ensureCsrf() : undefined;
      const data = await this.send<T>(method, path, body, token);
      this.captureToken(data);
      return data;
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      if (needsCsrf && err.code === "csrf_error") {
        // The session changed under us (expired or rotated): fetch a new token and retry once.
        const token = await this.ensureCsrf(true);
        const data = await this.send<T>(method, path, body, token);
        this.captureToken(data);
        return data;
      }
      if (err.status === 401 && !path.startsWith("/auth/")) this.onUnauthorized?.();
      throw err;
    }
  }

  private captureToken(data: unknown): void {
    const token = (data as { csrf_token?: unknown } | null)?.csrf_token;
    if (typeof token === "string") this.csrfToken = token;
  }

  async me(): Promise<User | null> {
    try {
      return (await this.request<{ user: User }>("GET", "/auth/me")).user;
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return null;
      throw err;
    }
  }

  async register(email: string, password: string): Promise<User> {
    return (await this.request<{ user: User }>("POST", "/auth/register", { email, password })).user;
  }

  async login(email: string, password: string): Promise<User> {
    return (await this.request<{ user: User }>("POST", "/auth/login", { email, password })).user;
  }

  async logout(): Promise<void> {
    await this.request("POST", "/auth/logout", {});
  }

  listTasks(filters: TaskFilters = {}): Promise<TaskPage> {
    return this.request("GET", `/tasks${buildQuery(filters)}`);
  }

  summary(): Promise<Summary> {
    return this.request("GET", "/tasks/summary");
  }

  createTask(input: TaskInput): Promise<Task> {
    return this.request("POST", "/tasks", input);
  }

  updateTask(id: number, input: Partial<TaskInput>): Promise<Task> {
    return this.request("PATCH", `/tasks/${id}`, input);
  }

  async deleteTask(id: number): Promise<void> {
    await this.request("DELETE", `/tasks/${id}`);
  }
}

export function buildQuery(filters: TaskFilters): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === "" || value === false) continue;
    params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}
