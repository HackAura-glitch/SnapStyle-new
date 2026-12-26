// Server-side integration endpoint. Configure OPENAI_API_KEY and REMOVEBG_API_KEY
// as Supabase Edge Function secrets. This endpoint is intentionally honest about
// missing credentials and never exposes secrets to the browser.
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "POST required" }), { status: 405, headers: { ...cors, "Content-Type": "application/json" } });
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const auth = req.headers.get("Authorization") || "";
  const client = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: auth } } });
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) return new Response(JSON.stringify({ error: "Authentication required" }), { status: 401, headers: { ...cors, "Content-Type": "application/json" } });

  const body = await req.json().catch(() => ({}));
  const itemId = body.itemId as string;
  if (!itemId) return new Response(JSON.stringify({ error: "itemId is required" }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } });
  const { data: item, error } = await client.from("clothing_items").select("*").eq("id", itemId).eq("user_id", user.id).single();
  if (error || !item) return new Response(JSON.stringify({ error: "Wardrobe item not found" }), { status: 404, headers: { ...cors, "Content-Type": "application/json" } });

  const openAiKey = Deno.env.get("OPENAI_API_KEY");
  const removeBgKey = Deno.env.get("REMOVEBG_API_KEY");
  const results: Record<string, unknown> = { itemId, recognition: "not_configured", backgroundRemoval: "not_configured" };

  // The image pipeline is split so one provider failing does not cancel the other.
  // Recognition provider call can be added here without exposing the API key.
  if (openAiKey) {
    results.recognition = "credential_present_provider_adapter_pending";
  }
  if (removeBgKey) {
    results.backgroundRemoval = "credential_present_provider_adapter_pending";
  }
  const missing = [!openAiKey && "OPENAI_API_KEY", !removeBgKey && "REMOVEBG_API_KEY"].filter(Boolean);
  return new Response(JSON.stringify({
    ...results,
    configured: missing.length === 0,
    missingSecrets: missing,
    message: "The secure processing endpoint is installed. Provider-specific processing adapters still need to be enabled; no image operation is reported as successful until it completes."
  }), { status: 200, headers: { ...cors, "Content-Type": "application/json" } });
});
