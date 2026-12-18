// @vitest-environment jsdom
import { createElement } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Calculator } from "./Calculator";

beforeEach(() => {
  window.localStorage.clear();
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ id: "abcdEFGH12" })));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("calculator click-through", () => {
  it("fills the example, calculates, shows results and a share link", async () => {
    render(createElement(Calculator));
    fireEvent.click(screen.getByRole("button", { name: /fill in an example/i }));
    fireEvent.click(screen.getByRole("button", { name: /calculate my savings/i }));
    expect(await screen.findByText("You spend today")).toBeTruthy();
    expect(screen.getByText(/How we calculated this/)).toBeTruthy();
    await waitFor(() => expect(screen.getByLabelText(/shareable report link/i)).toBeTruthy());
    expect((screen.getByLabelText(/shareable report link/i) as HTMLInputElement).value).toMatch(/\/r\/abcdEFGH12$/);
    expect(screen.getByRole("button", { name: /save report/i })).toBeTruthy(); // email is asked only after results
  });

  it("still shows results when saving the shareable link fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
    render(createElement(Calculator));
    fireEvent.click(screen.getByRole("button", { name: /fill in an example/i }));
    fireEvent.click(screen.getByRole("button", { name: /calculate my savings/i }));
    expect(await screen.findByText("You spend today")).toBeTruthy();
    await waitFor(() => expect(screen.getByText(/could not create a shareable link/i)).toBeTruthy());
  });

  it("shows friendly errors and no results when required fields are empty", () => {
    render(createElement(Calculator));
    fireEvent.click(screen.getByRole("button", { name: /calculate my savings/i }));
    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    expect(screen.queryByText("You spend today")).toBeNull();
  });

  it("restores the saved form after a reload", async () => {
    const saved = [{ id: "x1", label: "Saved bot", modelId: "gpt-4o", requests: "123", inputTokens: "10", outputTokens: "5", task: "chat", quality: "good_enough", prefixPct: "0", batchPct: "0" }];
    window.localStorage.setItem("billshrink:form:v1", JSON.stringify(saved));
    vi.resetModules(); // a real reload starts with fresh module state
    const { Calculator: Reloaded } = await import("./Calculator");
    render(createElement(Reloaded));
    await waitFor(() => expect((screen.getByLabelText(/name \(optional\)/i) as HTMLInputElement).value).toBe("Saved bot"));
  });
});
