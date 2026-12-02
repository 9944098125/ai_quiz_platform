import { UiContext, type UiContextValues } from "@/context/ui/uiContext";
import { useContext } from "react";

export function useUi(): UiContextValues {
  const context = useContext(UiContext);

  if (!context) {
    throw new Error("useUi must be used with in a Ui Provider");
  }
  return context;
}
