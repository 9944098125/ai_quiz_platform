import { useEffect, useState, type ReactNode } from "react";
import { UiContext } from "./uiContext";

function getInitialSidebarState(): boolean {
  return localStorage.getItem("qa-gen-sidebar") === "true";
}

export function UiProvider({ children }: { children: ReactNode }) {
  const [isSidebarToggle, setIsSidebarToggle] = useState<boolean>(
    getInitialSidebarState,
  );

  useEffect(() => {
    localStorage.setItem("qa-gen-sidebar", String(isSidebarToggle));
  }, [isSidebarToggle]);

  const toggleSidebar = () => {
    setIsSidebarToggle((prev) => !prev);
  };

  return (
    <UiContext.Provider
      value={{ isSidebarToggle, setIsSidebarToggle, toggleSidebar } as any}
    >
      {children}
    </UiContext.Provider>
  );
}
