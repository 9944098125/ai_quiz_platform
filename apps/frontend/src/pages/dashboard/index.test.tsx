import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const onBoardingDialogSpy = vi.fn(() => (
  <div data-testid="onboarding-dialog" />
));

vi.mock("./components/onboarding-dialog", () => ({
  default: () => onBoardingDialogSpy(),
}));

import { Dashboard } from "./index.tsx";

describe("Dashboard page", () => {
  beforeEach(() => {
    onBoardingDialogSpy.mockClear();
  });

  it("renders OnBoardingDialog inside Dashboard", () => {
    const html = renderToStaticMarkup(<Dashboard />);

    expect(html).toContain('data-testid="onboarding-dialog"');
    expect(onBoardingDialogSpy).toHaveBeenCalledTimes(1);
  });
});
