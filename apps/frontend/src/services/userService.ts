import axios from "axios";

const TOKEN = "quiz_gen_token";
console.log(TOKEN);
export interface UserDto {
  id: string;
  username: string;
  preferredTopic: string;
  createdAt: string;
  updatedAt: string;
}

export interface OnboardingPayload {
  username: string | undefined;
  preferredTopic: string | undefined;
}

const api = axios.create({
  baseURL: "http://localhost:5050/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export async function onboardUser(payload: OnboardingPayload) {
  const res = await api.post("/users/onboard", payload);
  console.log("User Onboarding Response", res.data.data);
  return res.data?.data;
}
