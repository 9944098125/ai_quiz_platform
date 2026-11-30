import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Dashboard } from "./dashboard/index.tsx";
import { GenerateQuiz } from "./generate-quiz/index.tsx";

describe("Frontend pages", () => {
  it("renders Dashboard page content", () => {
    const html = renderToStaticMarkup(<Dashboard />);
    expect(html).toContain("AI Quiz");
  });

  it("renders GenerateQuiz page content", () => {
    const html = renderToStaticMarkup(<GenerateQuiz />);
    expect(html).toContain("Generate Quiz");
  });
});
