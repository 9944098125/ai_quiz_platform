import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { UiContext, type UiContextValues } from "@/context/ui/uiContext";
import Sidebar from "./sidebar.tsx";
import { listItems } from "./sidebar-items.ts";

function renderSidebar(
  uiOverrides: Partial<UiContextValues> = {},
  initialRoute = "/",
) {
  const uiValue: UiContextValues = {
    isSidebarToggle: false,
    toggleSidebar: vi.fn(),
    setIsSidebarToggle: vi.fn(),
    ...uiOverrides,
  };

  return renderToStaticMarkup(
    <UiContext.Provider value={uiValue}>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Sidebar />
      </MemoryRouter>
    </UiContext.Provider>,
  );
}

describe("Sidebar component", () => {
  it("hides brand and nav labels while showing expand arrow when collapsed", () => {
    const html = renderSidebar({ isSidebarToggle: false });

    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("max-w-0 opacity-0 invisible");
    expect(html).toContain("lucide-arrow-right-to-line");
    expect(html).toContain("justify-center");

    for (const item of listItems) {
      expect(html).toContain(item.text);
    }
  });

  it("reveals brand and all nav labels while showing collapse arrow when expanded", () => {
    const html = renderSidebar({ isSidebarToggle: true });

    expect(html).toContain('aria-hidden="false"');
    expect(html).toContain("max-w-52 opacity-100 visible");
    expect(html).toContain("lucide-arrow-left-to-line");
    expect(html).toContain("space-x-4");
    expect(html).toContain("AI Quiz Gen.");

    for (const item of listItems) {
      expect(html).toContain(item.text);
    }
  });

  it("highlights the active navigation link based on the current route", () => {
    const html = renderSidebar({ isSidebarToggle: true }, "/generate-quiz");

    expect(html).toContain(
      'aria-current="page" class="border-2 border-white text-white rounded-[.6rem]" href="/generate-quiz"',
    );
    expect(html).toContain(
      'class="border-2 border-purple-900 rounded-[.6rem]" href="/"',
    );
  });
});
