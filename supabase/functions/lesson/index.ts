// Bonding Sandbox: writes a lesson from a teacher's description.
// The Claude key lives only here, as the secret ANTHROPIC_API_KEY. See README, "Lessons written by AI".
import Anthropic from "npm:@anthropic-ai/sdk@1.23.0";
import { z } from "npm:zod@4.6.7";
import { betaZodOutputFormat } from "npm:@anthropic-ai/sdk@1.23.0/helpers/beta/zod";
import { SPEC } from "./spec.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const Task = z.object({
  kind: z.enum(["predict", "choice", "write", "number", "build", "product", "used_up", "heat", "cool", "click", "label", "watch", "safety", "lab", "mystery"]),
  question: z.string(), options: z.array(z.string()), right: z.number(), answer: z.number(), margin: z.number(), unit: z.string(),
  molecule: z.string(), count: z.number(), kelvin: z.number(), seconds: z.number(), label: z.string(), lab: z.string(),
});
const Lesson = z.object({
  title: z.string(), intro: z.string(), note: z.string(),
  steps: z.array(z.object({
    text: z.string(), bench: z.enum(["keep", "clear", "mix", "scene"]),
    mix: z.array(z.object({ name: z.string(), count: z.number() })), scene: z.string(), temperature: z.number(),
    labels: z.array(z.string()), equipment: z.array(z.string()), tasks: z.array(Task), in_order: z.boolean(),
    hint: z.string(), explanation: z.string(),
  })),
});

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (req.method === "GET") return reply(200, { ready: !!key });
  if (req.method !== "POST") return reply(405, { message: "Not allowed." });
  if (!key) return reply(503, { message: "The AI is not set up yet." });

  let ask = "";
  try { ask = String((await req.json()).ask ?? "").trim(); } catch { /* checked below */ }
  if (ask.length < 10 || ask.length > 2000) return reply(400, { message: "Describe the lesson in a few sentences." });

  // The database checks who is asking, with their own sign-in, and counts the use.
  const who = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/rpc/ai_take`, {
    method: "POST", body: "{}",
    headers: { "Content-Type": "application/json", apikey: req.headers.get("apikey") ?? "", Authorization: req.headers.get("Authorization") ?? "" },
  });
  if (who.status === 401 || who.status === 403) return reply(401, { message: "Sign in with a teacher account first." });
  if (!who.ok) { console.error("ai_take", who.status, await who.text()); return reply(500, { message: "The AI is not set up fully yet." }); }
  const ok = await who.json();
  if (ok === "teacher") return reply(403, { message: "Only teacher accounts can do this." });
  if (ok === "mine") return reply(429, { message: "That is the limit for today. It opens again tomorrow." });
  if (ok !== "ok") return reply(429, { message: "The AI has written all it can today. It opens again tomorrow." });

  try {
    const client = new Anthropic({ apiKey: key, timeout: 140_000, maxRetries: 0 });
    const msg = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      thinking: { type: "adaptive" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: betaZodOutputFormat(Lesson) },
      system: SPEC,
      messages: [{ role: "user", content: ask }],
    });
    if (msg.stop_reason === "refusal") return reply(422, { message: "The AI would not write that one. Try describing it differently." });
    if (msg.stop_reason === "max_tokens" || !msg.parsed_output) return reply(502, { message: "The lesson came out too long. Ask for fewer steps." });
    return reply(200, { lesson: msg.parsed_output });
  } catch (e) {
    console.error(e);
    if (e instanceof Anthropic.AuthenticationError) return reply(503, { message: "The AI key is not working." });
    if (e instanceof Anthropic.RateLimitError) return reply(503, { message: "The AI is busy. Wait a minute." });
    if (e instanceof Anthropic.APIConnectionError) return reply(504, { message: "The AI took too long." });
    if (e instanceof Anthropic.APIError) return reply(502, { message: "The AI had a problem." });
    if (e instanceof Anthropic.AnthropicError) return reply(502, { message: "The lesson came out cut short. Ask for fewer steps." });   // the answer did not parse
    return reply(500, { message: "That did not work." });
  }
});
