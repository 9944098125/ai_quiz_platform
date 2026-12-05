import "./App.css";
import { UiProvider } from "./context/ui/UiProvider";
import { UserProvider } from "./context/user/userProvider";
import { BaseRoutes } from "./routes/base-routes";

export default function App() {
  return (
    <UiProvider>
      <UserProvider>
        <BaseRoutes />
      </UserProvider>
    </UiProvider>
  );
}
