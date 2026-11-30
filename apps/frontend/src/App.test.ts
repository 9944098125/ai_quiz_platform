import { describe, expect, it } from "vitest";
import App from "./App.tsx";
import { BaseRoutes } from "./routes/base-routes.tsx";

describe("frontend app & routing smoke tests", () => {
  it("exports the root App component", () => {
    expect(typeof App).toBe("function");
  });

  it("exports BaseRoutes without requiring DOM globals on import", () => {
    expect(typeof BaseRoutes).toBe("function");
  });
});
