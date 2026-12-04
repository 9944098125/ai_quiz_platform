import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const onBoardingDialogSpy = vi.fn(
  ({ open }: { open: boolean; setOpen: (value: boolean) => void }) => (
    <div data-testid="onboarding-dialog" data-open={String(open)} />
  ),
);

vi.mock("./components/onboarding-dialog", () => ({
  default: (props: { open: boolean; setOpen: (value: boolean) => void }) =>
    onBoardingDialogSpy(props),
}));

import { Dashboard } from "./index.tsx";

describe("Dashboard page", () => {
  beforeEach(() => {
    onBoardingDialogSpy.mockClear();
  });

  it("renders OnBoardingDialog with initial closed state and state setter", () => {
    const html = renderToStaticMarkup(<Dashboard />);

    expect(html).toContain('data-testid="onboarding-dialog"');
    expect(html).toContain('data-open="false"');
    expect(onBoardingDialogSpy).toHaveBeenCalledTimes(1);
    expect(onBoardingDialogSpy).toHaveBeenCalledWith({
      open: false,
      setOpen: expect.any(Function),
    });
  });
});
