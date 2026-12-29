import { supabaseAdmin } from "../config/supabase.js";
import { mapCompany } from "../utils/mappers.js";
import { HttpError, isUuid } from "../utils/response.js";

/**
 * GET /api/v1/companies
 */
export async function listCompanies(_req, res) {
  const { data, error } = await supabaseAdmin
    .from("companies")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw new HttpError(500, "Could not load companies.", { code: "DB_ERROR" });
  }
  return res.json((data ?? []).map(mapCompany));
}

/**
 * GET /api/v1/companies/:id
 */
export async function getCompany(req, res) {
  const identifier = req.params.id;
  const column = isUuid(identifier) ? "id" : "slug";

  const { data, error } = await supabaseAdmin
    .from("companies")
    .select("*")
    .eq(column, identifier)
    .maybeSingle();

  if (error || !data) {
    throw new HttpError(404, "Company not found.", { code: "NOT_FOUND" });
  }
  return res.json(mapCompany(data));
}
