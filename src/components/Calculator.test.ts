// @vitest-environment jsdom
import { createElement } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Calculator } from "./Calculator";

const intakeLine = {
  id: "line-1", label: "Support bot", modelId: "gpt-4o", requestsPerMonth: 40000, avgInputTokens: 3000, avgOutputTokens: 350,
  task: "chat", quality: "good_enough", cachedPrefixShare: 0.7, batchableShare: 0, inferred: ["avgInputTokens"],
};

beforeEach(() => {
  window.localStorage.clear();
  vi.stubGlobal("fetch", vi.fn(async (url: string) =>
    url === "/api/intake" ? Response.json({ ok: true, lines: [intakeLine] }) : Response.json({ id: "abcdEFGH12" })));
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

  it("fills the form from a plain-English description and marks guessed values as Estimated", async () => {
    render(createElement(Calculator));
    fireEvent.change(screen.getByLabelText(/describe your llm workload/i), { target: { value: "Support bot on GPT-4, 40k chats a month" } });
    fireEvent.click(screen.getByRole("button", { name: /fill the form for me/i }));
    await waitFor(() => expect((screen.getByLabelText(/requests per month/i) as HTMLInputElement).value).toBe("40000"));
    expect(screen.getAllByText(/estimated, please check/i).length).toBe(1); // only input tokens was inferred
    fireEvent.change(screen.getByLabelText(/input tokens/i), { target: { value: "2800" } });
    expect(screen.queryByText(/estimated, please check/i)).toBeNull(); // editing counts as reviewing
  });

  it("keeps the manual form working with a clear message when the AI is unavailable", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) =>
      url === "/api/intake" ? Response.json({ ok: false, fallback: true, message: "Automatic fill has reached its daily limit." }, { status: 503 }) : Response.json({ id: "abcdEFGH12" })));
    render(createElement(Calculator));
    fireEvent.change(screen.getByLabelText(/describe your llm workload/i), { target: { value: "Support bot on GPT-4, 40k chats a month" } });
    fireEvent.click(screen.getByRole("button", { name: /fill the form for me/i }));
    expect(await screen.findByText(/daily limit/i)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /fill in an example/i }));
    fireEvent.click(screen.getByRole("button", { name: /calculate my savings/i }));
    expect(await screen.findByText("You spend today")).toBeTruthy();
  });
});
