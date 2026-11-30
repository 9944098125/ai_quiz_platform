import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Layout from "./index.tsx";

describe("Layout component", () => {
  it("renders sidebar, navbar, and active Outlet child route", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<div>Active Outlet Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(html).toContain("Sidebar");
    expect(html).toContain("Navbar");
    expect(html).toContain("Active Outlet Content");
    expect(html).toContain("overflow-y-auto");
    expect(html).toContain("flex-col");
  });
});
