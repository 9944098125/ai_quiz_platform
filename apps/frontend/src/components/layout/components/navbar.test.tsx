import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { UiContext, type UiContextValues } from "@/context/ui/uiContext";
import Navbar from "./navbar.tsx";

function renderNavbar(isSidebarToggle: boolean) {
  const uiValue: UiContextValues = {
    isSidebarToggle,
    toggleSidebar: vi.fn(),
    setIsSidebarToggle: vi.fn(),
  };

  return renderToStaticMarkup(
    <UiContext.Provider value={uiValue}>
      <Navbar />
    </UiContext.Provider>,
  );
}

describe("Navbar component", () => {
  it("shows the navbar title when sidebar is collapsed", () => {
    const html = renderNavbar(false);

    expect(html).toContain("AI Quiz Gen.");
    expect(html).toContain('aria-hidden="false"');
    expect(html).toContain("opacity-100 visible");
  });

  it("hides the navbar title and disables pointer events when sidebar is expanded", () => {
    const html = renderNavbar(true);

    expect(html).toContain("AI Quiz Gen.");
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("opacity-0 invisible");
    expect(html).toContain("pointer-events-none");
  });
});
