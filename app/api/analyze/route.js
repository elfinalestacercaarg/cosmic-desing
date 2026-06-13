// app/api/analyze/route.js — Análisis con Azure OpenAI (Kimi-K2)
export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req) {
  try {
    const { profile } = await req.json();

    const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
    const apiKey   = process.env.AZURE_OPENAI_API_KEY;
    const deploy   = process.env.AZURE_OPENAI_DEPLOYMENT || "Kimi-K2-Thinking";

    if (!endpoint || !apiKey) {
      return Response.json({ error: "Faltan variables AZURE_OPENAI_* en Vercel." }, { status: 500 });
    }

    const url = `${endpoint}/models/chat/completions?api-version=2024-05-01-preview`;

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

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "api-key": apiKey },
      body: JSON.stringify({
        model: deploy,
        max_tokens: 1024,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      return Response.json({ error: `Azure error: ${err}` }, { status: 500 });
    }

    const data = await res.json();
    const text = data.choices?.[0]?.message?.content || "Sin respuesta del modelo.";
    return Response.json({ analysis: text });

  } catch (e) {
    return Response.json({ error: e.message || "Error interno." }, { status: 500 });
  }
}
