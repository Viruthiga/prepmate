import { supabaseAdmin } from "../config/supabase.js";
import { HttpError, sendNoContent } from "../utils/response.js";

/**
 * POST /api/v1/contact
 */
export async function submitContact(req, res) {
  const { name, email, message } = req.body;

  const { error } = await supabaseAdmin.from("contact_messages").insert({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    message: message.trim(),
  });

  if (error) {
    throw new HttpError(500, "Could not send your message. Please try again.", {
      code: "DB_ERROR",
    });
  }

  return sendNoContent(res);
}
