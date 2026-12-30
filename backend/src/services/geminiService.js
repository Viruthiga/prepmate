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

async function saveAiConversation({ userId, feature, title, userPrompt, assistantReply, conversationId }) {
  if (!userId) return null;
  try {
    let convId = conversationId ?? null;
    if (!convId) {
      const { data: conv } = await supabaseAdmin
        .from("ai_conversations")
        .insert({
          user_id: userId,
          feature,
          title: (title || "PrepMate AI Session").slice(0, 120),
        })
        .select("id")
        .maybeSingle();
      convId = conv?.id ?? null;
    } else {
      await supabaseAdmin
        .from("ai_conversations")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", convId)
        .eq("user_id", userId);
    }

    if (convId) {
      await supabaseAdmin.from("ai_messages").insert([
        { conversation_id: convId, user_id: userId, role: "user", message: userPrompt },
        { conversation_id: convId, user_id: userId, role: "assistant", message: assistantReply },
      ]);
    }
    return convId;
  } catch (err) {
    console.warn("[ai_conversations] Failed to save conversation:", err?.message ?? err);
    return null;
  }
}

/**
 * Reusable Google Gemini REST client.
 * Uses GEMINI_API_KEY strictly on the backend — never exposed to the browser.
 */
export async function generateWithGemini({
  systemInstruction,
  prompt,
  userId,
  feature,
  title,
  conversationId,
}) {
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
  await saveAiConversation({
    userId,
    feature,
    title,
    userPrompt: prompt,
    assistantReply: text,
    conversationId,
  });
  return text;
}
