import { describe, expect, it, vi } from "vitest";
import { append, el, replaceChildren } from "./dom";
import { XSS } from "./test/helpers";

describe("el", () => {
  it("renders text as text, never as markup", () => {
    const node = el("p", { text: XSS }, XSS);
    expect(node.querySelector("img")).toBeNull();
    expect(node.textContent).toBe(XSS + XSS);
    expect(node.innerHTML).not.toContain("<img");
  });

  it("sets class, attributes and handlers", () => {
    const onClick = vi.fn();
    const node = el("button", {
      class: "a b",
      attrs: { type: "button", required: true, hidden: false, missing: undefined, "data-n": 3 },
      on: { click: onClick },
    });
    node.click();
    expect(onClick).toHaveBeenCalledOnce();
    expect(node.className).toBe("a b");
    expect(node.getAttribute("required")).toBe("");
    expect(node.hasAttribute("hidden")).toBe(false);
    expect(node.hasAttribute("missing")).toBe(false);
    expect(node.getAttribute("data-n")).toBe("3");
  });

  it("ignores empty children and replaces content", () => {
    const parent = el("div", {}, "a", null, undefined, false, el("span"));
    expect(parent.childNodes).toHaveLength(2);
    replaceChildren(parent, "only");
    expect(parent.textContent).toBe("only");
    append(parent, "!");
    expect(parent.textContent).toBe("only!");
  });
});
