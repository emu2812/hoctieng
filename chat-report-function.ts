// Ham nhan bao cao phien tro chuyen AI (chat-report) - Supabase Edge Function (Deno).
// Client gui {reason, note, session_started_at} kem JWT nguoi dung (nhu ai-tutor).
// Chi luu toi thieu: user_id, thoi diem bao cao, thoi diem phien, ly do, ghi chu ngan.
// KHONG luu transcript, audio, video. Chi service_role moi ghi bang (xem chat_reports.sql);
// nguoi dung khong doc truc tiep duoc bao cao cua nguoi khac.
// Deploy: supabase functions deploy chat-report --verify-jwt
//   (helper hien tai chi deploy duoc ai-tutor/pronounce, chua co lenh deploy chung -
//    hoac mo rong helper bang mot lenh deploy moi).
// Bien moi truong co san cua Edge Functions: SUPABASE_URL, SUPABASE_ANON_KEY,
// SUPABASE_SERVICE_ROLE_KEY. Bang chat_reports phai tao truoc bang chat_reports.sql.

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const supaUrl = Deno.env.get("SUPABASE_URL");
    const anon = Deno.env.get("SUPABASE_ANON_KEY");
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supaUrl || !anon || !service) return json({ error: "server_misconfigured" }, 500);

    // Xac thuc JWT nhu ham ai-tutor: goi /auth/v1/user, khong ok -> 401.
    const auth = req.headers.get("Authorization") || "";
    const userRes = await fetch(`${supaUrl}/auth/v1/user`, {
      headers: { Authorization: auth, apikey: anon },
    });
    if (!userRes.ok) return json({ error: "unauthorized" }, 401);
    const user = await userRes.json().catch(() => null);
    const userId = user && (user as { id?: string }).id;
    if (!userId) return json({ error: "unauthorized" }, 401);

    const body = await req.json().catch(() => ({}));
    const reason = String((body as { reason?: unknown }).reason || "").trim().slice(0, 200);
    const note = String((body as { note?: unknown }).note || "").slice(0, 500);
    const startedRaw = (body as { session_started_at?: unknown }).session_started_at;
    const started = startedRaw ? new Date(String(startedRaw)) : null;
    if (!reason) return json({ error: "bad_payload" }, 400);

    const ins = await fetch(`${supaUrl}/rest/v1/chat_reports`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: service,
        Authorization: `Bearer ${service}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        user_id: userId,
        reason,
        note: note || null,
        session_started_at: started && !isNaN(started.getTime()) ? started.toISOString() : null,
      }),
    });
    if (!ins.ok) {
      console.error("chat-report insert failed", ins.status);
      return json({ error: "db_error" }, 500);
    }
    return json({ ok: true });
  } catch (e) {
    console.error("chat-report error", e);
    return json({ error: "server_error" }, 500);
  }
});
