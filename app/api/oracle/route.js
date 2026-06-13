// app/api/oracle/route.js — Oráculo del día con Azure OpenAI (Kimi-K2)
export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST() {
  try {
    const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
    const apiKey   = process.env.AZURE_OPENAI_API_KEY;
    const deploy   = process.env.AZURE_OPENAI_DEPLOYMENT || "Kimi-K2-Thinking";

    if (!endpoint || !apiKey) {
      return Response.json({ error: "Faltan variables AZURE_OPENAI_* en Vercel." }, { status: 500 });
    }

    const url = `${endpoint}/models/chat/completions?api-version=2024-05-01-preview`;
    const today = new Date().toLocaleDateString("es-AR", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    });

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "api-key": apiKey },
      body: JSON.stringify({
        model: deploy,
        max_tokens: 600,
        messages: [{
          role: "user",
          content: `Hoy es ${today}. Eres un oráculo cósmico. Escribe un mensaje energético del día para toda la humanidad. Menciona la energía lunar aproximada de hoy, el planeta o tránsito dominante de la semana, y una enseñanza espiritual profunda. Máximo 180 palabras, en español, poético y elevado. Solo el mensaje, sin explicaciones previas.`,
        }],
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      return Response.json({ error: `Azure error: ${err}` }, { status: 500 });
    }

    const data = await res.json();
    const text = data.choices?.[0]?.message?.content?.trim() || "Sin respuesta.";
    return Response.json({ oracle: text });

  } catch (e) {
    return Response.json({ error: e.message || "Error interno." }, { status: 500 });
  }
}
