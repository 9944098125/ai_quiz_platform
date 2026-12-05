import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockPost, mockCreate } = vi.hoisted(() => {
  const post = vi.fn();
  const create = vi.fn(() => ({ post }));
  return { mockPost: post, mockCreate: create };
});

vi.mock("axios", () => ({
  default: {
    create: mockCreate,
  },
}));

import { onboardUser } from "./userService.ts";

describe("userService", () => {
  beforeEach(() => {
    mockPost.mockReset();
  });

  it("creates an axios instance pointing to the backend API", async () => {
    vi.resetModules();
    await import("./userService.ts");

    expect(mockCreate).toHaveBeenCalledWith({
      baseURL: "http://localhost:5050/api",
      headers: {
        "Content-Type": "application/json",
      },
    });
  });

  it("posts onboarding payload to /users/onboard and returns data payload", async () => {
    const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    const responseData = {
      user: {
        id: "user-1",
        username: "alex_dev",
        preferredTopic: "TypeScript",
        createdAt: "2026-12-05T00:00:00.000Z",
        updatedAt: "2026-12-05T00:00:00.000Z",
      },
      token: "jwt-token-123",
    };
    const mockResponse = {
      data: {
        success: true,
        data: responseData,
      },
    };
    mockPost.mockResolvedValueOnce(mockResponse);

    const payload = { username: "alex_dev", preferredTopic: "TypeScript" };
    const result = await onboardUser(payload);

    expect(mockPost).toHaveBeenCalledWith("/users/onboard", payload);
    expect(result).toEqual(responseData);
    expect(consoleSpy).toHaveBeenCalledWith(
      "User Onboarding Response",
      responseData,
    );

    consoleSpy.mockRestore();
  });

  it("propagates errors when onboarding request fails", async () => {
    const error = new Error("Network error");
    mockPost.mockRejectedValueOnce(error);

    await expect(
      onboardUser({ username: "alex_dev", preferredTopic: "TypeScript" }),
    ).rejects.toThrow("Network error");
  });
});
