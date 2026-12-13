import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  it("shows the app name", () => {
    expect(renderToString(<App />)).toContain("Split");
  });

  it("starts on the Group list", () => {
    expect(renderToString(<App />)).toContain("No Groups yet");
  });
});
