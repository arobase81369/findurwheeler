import { apiPost } from "@/lib/api";
import { parseLeadBody } from "@/lib/leads";

/**
 * POST /api/leads
 * Proxies to the public WordPress endpoint:
 *   POST {FWY_API_BASE_URL}/leads/generate
 *
 * Keeps the browser off WordPress (consistent with search/newsletter proxies),
 * applies honeypot + validation, and maps field names to the plugin payload.
 */
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const parsed = parseLeadBody(body);
  if (!parsed.ok) {
    return Response.json({ ok: false, message: parsed.message }, { status: 400 });
  }

  // Silent success for bots — do not call WordPress
  if (parsed.spam) {
    return Response.json({ ok: true });
  }

  try {
    const payload = await apiPost("/leads/generate", parsed.data);
    const id = payload?.data?.id ?? payload?.id ?? null;
    return Response.json({
      ok: true,
      id,
      message: payload?.message ?? "Lead submitted successfully.",
    });
  } catch (error) {
    console.error("[api/leads]", error?.message ?? error);
    return Response.json(
      { ok: false, message: "Something went wrong. Please try again." },
      { status: 502 },
    );
  }
}
