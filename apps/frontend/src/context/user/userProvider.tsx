import {
  onboardUser,
  type OnboardingPayload,
  type UserDto,
} from "@/services/userService";
import { useEffect, useState, type ReactNode } from "react";
import { UserContext } from "./userContext";

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState<boolean>(() => {
    if (typeof localStorage === "undefined") return false;
    return Boolean(localStorage.getItem("quiz_gen_token"));
  });

  useEffect(() => {
    if (typeof localStorage === "undefined") return;
    const token = localStorage.getItem("quiz_gen_token");

    if (!token) return;

    let isMounted = true;
    console.log(isMounted);

    // call get current user promise function here

    return () => {
      isMounted = false;
    };
  }, []);

  const onboard = async (payload: OnboardingPayload): Promise<UserDto> => {
    const { user: onboardedUser, token: onboardedToken } =
      await onboardUser(payload);
    setUser(onboardedUser);
    localStorage.setItem("quiz_gen_token", onboardedToken);
    return onboardedUser;
  };

  const resetUser = () => {
    if (typeof localStorage !== undefined) {
      localStorage.removeItem("quiz_gen_token");
    }
    setUser(null);
    setIsBootstrapping(false);
  };

  return (
    <UserContext.Provider value={{ user, isBootstrapping, onboard, resetUser }}>
      {children}
    </UserContext.Provider>
  );
}
