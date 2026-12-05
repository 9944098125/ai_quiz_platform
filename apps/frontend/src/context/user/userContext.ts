import type { OnboardingPayload, UserDto } from "@/services/userService";
import { createContext } from "react";

export interface UserContextValues {
  user: UserDto | null;
  onboard: (payload: OnboardingPayload) => Promise<UserDto>;
  resetUser: () => void;
  isBootstrapping: boolean;
}

export const UserContext = createContext<UserContextValues | null>(null);
