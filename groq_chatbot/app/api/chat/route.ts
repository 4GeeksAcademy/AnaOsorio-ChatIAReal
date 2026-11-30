const MODEL = "qwen/qwen3.8-27b";

type Message = { role: "user" | "assistant"; content: string };

export async function POST(request: Request) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "La clave de Groq no está configurada en el servidor." }, { status: 500 });
  }

  let messages: unknown;
  try {
    ({ messages } = await request.json());
  } catch {
    return Response.json({ error: "No se pudo leer la conversación." }, { status: 400 });
  }

  if (!Array.isArray(messages) || messages.length === 0 || !messages.every((message: Message) =>
    message && (message.role === "user" || message.role === "assistant") && typeof message.content === "string" && message.content.trim()
  )) {
    return Response.json({ error: "La conversación no tiene un formato válido." }, { status: 400 });
  }

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model: MODEL, messages: messages.map(({ role, content }: Message) => ({ role, content })) }),
    });

    if (!response.ok) {
      const error = response.status === 429
        ? "Groq está recibiendo demasiadas solicitudes. Inténtalo de nuevo en unos momentos."
        : response.status === 401 || response.status === 403
          ? "No se pudo autorizar la conexión con Groq. Revisa la clave de API."
          : "Groq no pudo procesar la solicitud. Inténtalo de nuevo.";
      return Response.json({ error }, { status: response.status });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim() || !data.usage) {
      return Response.json({ error: "Groq devolvió una respuesta incompleta. Inténtalo de nuevo." }, { status: 502 });
    }

    return Response.json({ content, usage: data.usage, model: data.model || MODEL });
  } catch {
    return Response.json({ error: "No se pudo conectar con Groq. Comprueba tu conexión e inténtalo de nuevo." }, { status: 502 });
  }
}