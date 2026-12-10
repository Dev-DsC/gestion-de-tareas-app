import { el } from "../dom";

export interface Field<T extends HTMLElement> {
  wrapper: HTMLDivElement;
  control: T;
  setError(message: string | undefined): void;
}

let counter = 0;

export function field<T extends HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
  label: string,
  control: T,
): Field<T> {
  const id = `field-${++counter}`;
  const errorId = `${id}-error`;
  control.id = id;
  control.classList.add("input");
  const error = el("p", { class: "field-error", attrs: { id: errorId, role: "alert" } });
  error.hidden = true;
  const wrapper = el(
    "div",
    {},
    el("label", { class: "label", text: label, attrs: { for: id } }),
    control,
    error,
  );
  return {
    wrapper,
    control,
    setError(message) {
      error.hidden = !message;
      error.textContent = message ?? "";
      if (message) {
        control.setAttribute("aria-invalid", "true");
        control.setAttribute("aria-describedby", errorId);
      } else {
        control.removeAttribute("aria-invalid");
        control.removeAttribute("aria-describedby");
      }
    },
  };
}

export function option(value: string, label: string): HTMLOptionElement {
  const node = el("option", { text: label });
  node.value = value;
  return node;
}

export function select(options: Array<[string, string]>, value = ""): HTMLSelectElement {
  const node = el("select");
  for (const [v, l] of options) node.appendChild(option(v, l));
  node.value = value;
  return node;
}

export function input(type: string, attrs: Record<string, string | number> = {}): HTMLInputElement {
  return el("input", { attrs: { type, ...attrs } });
}
