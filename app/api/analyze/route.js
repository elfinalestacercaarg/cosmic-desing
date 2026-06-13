// app/api/analyze/route.js — Análisis de perfil con Claude (server-side, key segura)
import Anthropic from "@anthropic-ai/sdk";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req) {
  try {
    const { profile } = await req.json();
    if (!process.env.ANTHROPIC_API_KEY) {
      return Response.json({ error: "Falta ANTHROPIC_API_KEY en el servidor." }, { status: 500 });
    }
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const prompt = `Eres un guía espiritual experto en Human Design, Numerología y Astrología.
Analiza este perfil cósmico con profundidad, poesía y precisión.

Nombre: ${profile.name}
Sol: ${profile.zodiac?.name} (${profile.zodiac?.el}, regente ${profile.zodiac?.ruler})
Luna: ${profile.moon?.name || "—"} · Ascendente: ${profile.ascendant?.name || "sin hora exacta"}
Human Design: ${profile.hd?.name} ${profile.hd?.profile} · Estrategia: ${profile.hd?.strategy} · Autoridad: ${profile.hd?.authority}
Camino de Vida: ${profile.lifePath?.number} (${profile.lifePath?.title})
Expresión: ${profile.expression} · Alma: ${profile.soulUrge} · Personalidad: ${profile.personality}
Arquetipo: ${profile.archetype?.name}

Escribe en español rioplatense, hablándole directamente a ${profile.name}.
Integra TODOS los sistemas en un retrato coherente: dones únicos, misión de vida, sombra a integrar y un mensaje de activación final.
Máximo 320 palabras. Profundo, concreto y elevado. Sin listas, en prosa fluida.`;

    const msg = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });
    const text = msg.content.filter((b) => b.type === "text").map((b) => b.text).join("");
    return Response.json({ analysis: text });
  } catch (e) {
    return Response.json({ error: e.message || "Error al generar el análisis." }, { status: 500 });
  }
}
