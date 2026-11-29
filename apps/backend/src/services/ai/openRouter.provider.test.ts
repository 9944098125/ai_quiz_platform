import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/appError.js";
import { OpenRouterProvider } from "./openRouter.provider.js";

describe("OpenRouterProvider", () => {
  const originalApiKey = env.llm.apiKey;
  const provider = new OpenRouterProvider();

  beforeEach(() => {
    (env.llm as { apiKey: string }).apiKey = "test-openrouter-key";
  });

  afterEach(() => {
    (env.llm as { apiKey: string }).apiKey = originalApiKey;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("throws 500 INTERNAL_ERROR when LLM_API_KEY is missing", async () => {
    (env.llm as { apiKey: string }).apiKey = "";

    await expect(
      provider.generateJson({
        systemPrompt: "sys",
        userPrompt: "usr",
      }),
    ).rejects.toMatchObject<Partial<AppError>>({
      statusCode: 500,
      code: "INTERNAL_ERROR",
    });
  });

  it("maps HTTP 429 from OpenRouter to 429 RATE_LIMITED", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 429 })),
    );

    await expect(
      provider.generateJson({ systemPrompt: "sys", userPrompt: "usr" }),
    ).rejects.toMatchObject<Partial<AppError>>({
      statusCode: 429,
      code: "RATE_LIMITED",
    });
  });

  it("maps non-OK OpenRouter HTTP errors to 502 AI_PROVIDER_ERROR", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 503 })),
    );

    await expect(
      provider.generateJson({ systemPrompt: "sys", userPrompt: "usr" }),
    ).rejects.toMatchObject<Partial<AppError>>({
      statusCode: 502,
      code: "AI_PROVIDER_ERROR",
    });
  });

  it("maps TimeoutError to 504 AI_PROVIDER_ERROR", async () => {
    const timeoutError = new Error("Timed out");
    timeoutError.name = "TimeoutError";
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(timeoutError));

    await expect(
      provider.generateJson({ systemPrompt: "sys", userPrompt: "usr" }),
    ).rejects.toMatchObject<Partial<AppError>>({
      statusCode: 504,
      code: "AI_PROVIDER_ERROR",
    });
  });

  it("rejects empty response content with 502 AI_PROVIDER_ERROR", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ choices: [{ message: { content: "  " } }] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    await expect(
      provider.generateJson({ systemPrompt: "sys", userPrompt: "usr" }),
    ).rejects.toMatchObject<Partial<AppError>>({
      statusCode: 502,
      code: "AI_PROVIDER_ERROR",
    });
  });

  it("returns raw JSON content on successful response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            choices: [{ message: { content: '{"title":"JS"}' } }],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      ),
    );

    const content = await provider.generateJson({
      systemPrompt: "sys",
      userPrompt: "usr",
    });

    expect(content).toBe('{"title":"JS"}');
  });
});
