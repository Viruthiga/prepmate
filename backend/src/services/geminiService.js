import { env } from "../config/env.js";
import { supabaseAdmin } from "../config/supabase.js";
import { HttpError } from "../utils/response.js";

const GEMINI_TIMEOUT_MS = 25000;

async function logAiUsage(userId, feature) {
  if (!userId) return;
  try {
    await supabaseAdmin.from("ai_usage_logs").insert({
      user_id: userId,
      feature,
    });
  } catch (err) {
    console.warn("[ai_usage_logs] Failed to log AI usage:", err?.message ?? err);
  }
}

/**
 * Reusable Google Gemini REST client.
 * Uses GEMINI_API_KEY strictly on the backend — never exposed to the browser.
 */
export async function generateWithGemini({ systemInstruction, prompt, userId, feature }) {
  if (!env.GEMINI_API_KEY) {
    throw new HttpError(
      503,
      "The AI Career Assistant is not configured yet. Add GEMINI_API_KEY in backend/.env.",
      { code: "AI_NOT_CONFIGURED" },
    );
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;

  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 1024,
        },
      }),
    });
  } catch {
    throw new HttpError(502, "Could not reach Google Gemini right now. Please try again.", {
      code: "AI_NETWORK_ERROR",
    });
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    console.error("[Gemini API Error]", response.status, payload?.error?.message);
    throw new HttpError(502, "The AI assistant could not generate a response right now.", {
      code: "AI_PROVIDER_ERROR",
    });
  }

  const text =
    payload?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim() ?? "";

  if (!text) {
    throw new HttpError(502, "The AI assistant returned an empty response. Please try again.", {
      code: "AI_EMPTY_RESPONSE",
    });
  }

  await logAiUsage(userId, feature);
  return text;
}
