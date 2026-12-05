import {
  UserContext,
  type UserContextValues,
} from "@/context/user/userContext";
import { useContext } from "react";

export function useUser(): UserContextValues {
  const context = useContext(UserContext);

  if (!context) throw new Error("useUser must be used within a User Provider");

  return context;
}
