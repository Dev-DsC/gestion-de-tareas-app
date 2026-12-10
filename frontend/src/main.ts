import "./styles.css";
import { ApiClient } from "./api";
import { el, replaceChildren } from "./dom";
import type { User } from "./types";
import { mountApp } from "./views/appView";
import { mountAuth } from "./views/authView";

const root = document.getElementById("app");
if (!root) throw new Error("Missing #app element");
const container: HTMLElement = root;

const api = new ApiClient();

function showAuth(): void {
  mountAuth(container, api, showApp);
}

function showApp(user: User): void {
  api.onUnauthorized = showAuth;
  mountApp(container, api, user, showAuth);
}

async function start(): Promise<void> {
  replaceChildren(container, el("p", { class: "p-8 text-slate-400", text: "Loading..." }));
  try {
    const user = await api.me();
    if (user) showApp(user);
    else showAuth();
  } catch {
    replaceChildren(
      container,
      el(
        "div",
        { class: "mx-auto max-w-sm p-8" },
        el("p", { class: "alert-error", text: "Cannot reach the server.", attrs: { role: "alert" } }),
        el("button", { class: "btn btn-secondary mt-4", text: "Retry", attrs: { type: "button" }, on: { click: () => void start() } }),
      ),
    );
  }
}

void start();
