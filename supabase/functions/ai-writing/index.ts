import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// @ts-ignore: serve is from std
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { text } = await req.json();
    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");

    if (!GEMINI_API_KEY) {
      return new Response(JSON.stringify({ error: "GEMINI_API_KEY is missing in Supabase Secrets." }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Using the most basic stable v1 endpoint
    console.log("Calling Gemini API v1 for text:", text.slice(0, 50) + "...");
    const url = `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: text }] }]
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return new Response(JSON.stringify({ error: data.error?.message || "Gemini API Error" }), { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const output = data.candidates?.[0]?.content?.parts?.[0]?.text || "No response.";
    return new Response(output, { headers: { ...corsHeaders, "Content-Type": "text/plain" } });

  } catch (e) {
    return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
