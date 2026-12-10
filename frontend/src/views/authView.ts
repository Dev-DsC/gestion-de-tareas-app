import { ApiClient, ApiError } from "../api";
import { el, replaceChildren } from "../dom";
import type { User } from "../types";
import { field, input } from "./fields";

type Mode = "login" | "register";

export function mountAuth(
  root: HTMLElement,
  api: ApiClient,
  onAuthenticated: (user: User) => void,
): void {
  render("login");

  function render(mode: Mode): void {
    const isLogin = mode === "login";
    const email = field("Email", input("email", { autocomplete: "email", required: "" }));
    const password = field(
      "Password",
      input("password", {
        autocomplete: isLogin ? "current-password" : "new-password",
        required: "",
      }),
    );
    const formError = el("div", { class: "alert-error", attrs: { role: "alert" } });
    formError.hidden = true;
    const submit = el("button", {
      class: "btn btn-primary w-full",
      text: isLogin ? "Log in" : "Create account",
      attrs: { type: "submit" },
    });

    const form = el(
      "form",
      { class: "space-y-4", attrs: { novalidate: true } },
      formError,
      email.wrapper,
      password.wrapper,
      isLogin ? null : el("p", { class: "text-xs text-slate-400", text: "Use at least 10 characters." }),
      submit,
    );

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      email.setError(undefined);
      password.setError(undefined);
      formError.hidden = true;
      submit.disabled = true;
      submit.textContent = "Please wait...";
      try {
        const addr = email.control.value;
        const pass = password.control.value;
        const user = isLogin ? await api.login(addr, pass) : await api.register(addr, pass);
        onAuthenticated(user);
      } catch (err) {
        submit.disabled = false;
        submit.textContent = isLogin ? "Log in" : "Create account";
        if (err instanceof ApiError) {
          email.setError(err.details.email);
          password.setError(err.details.password);
          if (!err.details.email && !err.details.password) {
            formError.textContent = err.message;
            formError.hidden = false;
          }
        } else {
          formError.textContent = "Something went wrong. Try again.";
          formError.hidden = false;
        }
      }
    });

    const switchButton = el("button", {
      class: "font-medium text-sky-300 underline hover:text-sky-200",
      text: isLogin ? "Create one" : "Log in",
      attrs: { type: "button" },
      on: { click: () => render(isLogin ? "register" : "login") },
    });

    replaceChildren(
      root,
      el(
        "main",
        { class: "mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4", attrs: { id: "main" } },
        el("h1", { class: "mb-1 text-3xl font-bold text-white", text: "TaskCampus" }),
        el("p", {
          class: "mb-6 text-sm text-slate-400",
          text: isLogin ? "Log in to manage your tasks." : "Create an account to get started.",
        }),
        el(
          "div",
          { class: "card" },
          el("h2", { class: "mb-4 text-lg font-semibold", text: isLogin ? "Log in" : "Create account" }),
          form,
        ),
        el(
          "p",
          { class: "mt-4 text-center text-sm text-slate-400" },
          isLogin ? "No account yet? " : "Already registered? ",
          switchButton,
        ),
      ),
    );
    email.control.focus();
  }
}
