import { createContext } from "react";

export interface UiContextValues {
  isSidebarToggle: boolean;
  toggleSidebar: () => void;
  setIsSidebarToggle: (value: boolean) => void;
}

export const UiContext = createContext<UiContextValues | null>(null);
