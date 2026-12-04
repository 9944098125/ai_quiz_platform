import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { UiContext, type UiContextValues } from "@/context/ui/uiContext";
import Layout from "./index.tsx";

function renderLayout(uiOverrides: Partial<UiContextValues> = {}) {
  const uiValue: UiContextValues = {
    isSidebarToggle: false,
    toggleSidebar: vi.fn(),
    setIsSidebarToggle: vi.fn(),
    ...uiOverrides,
  };

  return renderToStaticMarkup(
    <UiContext.Provider value={uiValue}>
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<div>Active Outlet Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </UiContext.Provider>,
  );
}

describe("Layout component", () => {
  it("renders collapsed sidebar, navbar title, and scrollable Outlet content when isSidebarToggle is false", () => {
    const html = renderLayout({ isSidebarToggle: false });

    expect(html).toContain("w-18");
    expect(html).toContain("border-r-2 border-purple-600");
    expect(html).toContain("AI Quiz Gen.");
    expect(html).toContain("Dashboard");
    expect(html).toContain("Active Outlet Content");
    expect(html).toContain("flex-1 min-h-0 overflow-y-auto");
    expect(html).toContain("flex-col");
  });

  it("expands sidebar width and reveals labels when isSidebarToggle is true", () => {
    const html = renderLayout({ isSidebarToggle: true });

    expect(html).toContain("w-56 lg:w-70");
    expect(html).toContain("AI Quiz Gen.");
    expect(html).toContain("Generate Quiz");
    expect(html).toContain("opacity-100 visible");
    expect(html).toContain("Active Outlet Content");
  });
});
