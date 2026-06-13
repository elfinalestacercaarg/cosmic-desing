// app/api/oracle/route.js — Oráculo del día con búsqueda web real
import Anthropic from "@anthropic-ai/sdk";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST() {
  try {
    if (!process.env.ANTHROPIC_API_KEY) {
      return Response.json({ error: "Falta ANTHROPIC_API_KEY." }, { status: 500 });
    }
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const today = new Date().toLocaleDateString("es-AR", { weekday:"long", day:"numeric", month:"long", year:"numeric" });

    const msg = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      tools: [{ type: "web_search_20250305", name: "web_search" }],
      messages: [{
        role: "user",
        content: `Hoy es ${today}. Busca la fase lunar real de hoy y la posición planetaria relevante. Luego escribe un mensaje de oráculo cósmico para la humanidad: menciona la fase lunar actual, el planeta o tránsito dominante, y una enseñanza espiritual profunda. Máximo 180 palabras, en español, poético y elevado. Solo el mensaje final, sin explicar la búsqueda.`,
      }],
    });
    const text = msg.content.filter((b) => b.type === "text").map((b) => b.text).join("").trim();
    return Response.json({ oracle: text });
  } catch (e) {
    return Response.json({ error: e.message || "Error en el oráculo." }, { status: 500 });
  }
}
