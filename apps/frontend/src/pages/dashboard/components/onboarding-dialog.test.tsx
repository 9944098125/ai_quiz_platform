import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

type MockDialogProps = {
  open?: boolean;
  disablePointerDismissal?: boolean;
  onOpenChange?: (
    nextOpen: boolean,
    eventDetails?: { cancel: () => void },
  ) => void;
  children?: ReactNode;
};

let capturedDialogProps: MockDialogProps | undefined;

vi.mock("@/components/ui/dialog", () => ({
  Dialog: ({ children, ...props }: MockDialogProps) => {
    capturedDialogProps = props;
    return props.open ? <div data-testid="dialog">{children}</div> : null;
  },
  DialogContent: ({
    children,
    showCloseButton,
  }: {
    children?: ReactNode;
    showCloseButton?: boolean;
  }) => (
    <div data-show-close={String(showCloseButton ?? true)}>{children}</div>
  ),
  DialogHeader: ({ children }: { children?: ReactNode }) => (
    <div>{children}</div>
  ),
  DialogTitle: ({ children }: { children?: ReactNode }) => <h2>{children}</h2>,
  DialogDescription: ({ children }: { children?: ReactNode }) => (
    <p>{children}</p>
  ),
  DialogFooter: ({ children }: { children?: ReactNode }) => (
    <div>{children}</div>
  ),
}));

import OnBoardingDialog from "./onboarding-dialog.tsx";

describe("OnBoardingDialog component", () => {
  beforeEach(() => {
    capturedDialogProps = undefined;
  });

  it("renders onboarding form fields and submit button when open", () => {
    const setOpen = vi.fn();
    const html = renderToStaticMarkup(
      <OnBoardingDialog open={true} setOpen={setOpen} />,
    );

    expect(html).toContain("Welcome to QuizGen");
    expect(html).toContain("UserName");
    expect(html).toContain('id="username"');
    expect(html).toContain("Preferred Topic");
    expect(html).toContain('id="preferredTopic"');
    expect(html).toContain("Continue");
    expect(html).toContain('data-show-close="false"');
    expect(capturedDialogProps?.disablePointerDismissal).toBe(true);
  });

  it("does not render dialog contents when closed", () => {
    const html = renderToStaticMarkup(
      <OnBoardingDialog open={false} setOpen={vi.fn()} />,
    );

    expect(html).toBe("");
  });

  it("cancels dismissal attempts when onOpenChange is called with false", () => {
    const setOpen = vi.fn();
    renderToStaticMarkup(<OnBoardingDialog open={true} setOpen={setOpen} />);

    const cancel = vi.fn();
    capturedDialogProps?.onOpenChange?.(false, { cancel });

    expect(cancel).toHaveBeenCalledTimes(1);
    expect(setOpen).not.toHaveBeenCalled();
  });
});
