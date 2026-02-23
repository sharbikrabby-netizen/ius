import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const COBALT_API_URLS = [
  "https://api.cobalt.tools/api/json",
  "https://cobalt.sh/api/json",
  "https://api.cobalttravel.com/api/json"
];

async function tryCobalt(url: string) {
  for (const apiUrl of COBALT_API_URLS) {
    try {
      const resp = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ url, videoQuality: "720" }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.status !== "error") {
          console.log(`Successfully fetched from ${apiUrl}`);
          return data;
        }
      }
    } catch (e) { console.error(`Cobalt ${apiUrl} failed`); }
  }
  return null;
}

// @ts-ignore: serve is from std
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { url } = await req.json();
    if (!url) return new Response(JSON.stringify({ error: "No URL provided" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const cobalt = await tryCobalt(url);
    if (cobalt) {
      if (cobalt.status === "success" || cobalt.url || cobalt.stream) {
        return new Response(JSON.stringify({
          status: "success",
          url: cobalt.url || cobalt.stream,
          type: "video"
        }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      } else if (cobalt.status === "picker") {
        return new Response(JSON.stringify({
          status: "picker",
          items: cobalt.picker.map((item: any) => ({ url: item.url, type: "video" }))
        }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
    }

    return new Response(JSON.stringify({ error: "Could not find downloadable media." }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: "Server error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
