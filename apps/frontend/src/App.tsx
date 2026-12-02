import "./App.css";
import { UiProvider } from "./context/ui/UiProvider";
import { BaseRoutes } from "./routes/base-routes";

export default function App() {
  return (
    <UiProvider>
      <BaseRoutes />
    </UiProvider>
  );
}
