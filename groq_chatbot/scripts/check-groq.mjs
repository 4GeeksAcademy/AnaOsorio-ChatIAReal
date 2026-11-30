const apiKey = process.env.GROQ_API_KEY;
const model = process.env.GROQ_TEST_MODEL || "qwen/qwen3.8-27b";

if (!apiKey) {
  console.error("Falta GROQ_API_KEY en el archivo .env.");
  process.exitCode = 1;
} else {
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: "Responde únicamente: hola" }],
        max_tokens: 10,
      }),
    });
    const data = await response.json();

    if (!response.ok) {
      const detail = typeof data.error?.message === "string"
        ? data.error.message.replaceAll(apiKey, "[clave oculta]")
        : "No se recibió información adicional.";
      console.error(`Groq devolvió HTTP ${response.status}: ${detail}`);
      process.exitCode = 1;
    } else if (typeof data.choices?.[0]?.message?.content !== "string") {
      console.error("Groq devolvió una respuesta incompleta.");
      process.exitCode = 1;
    } else {
      console.log(`Conexión con Groq correcta. Modelo: ${data.model}`);
    }
  } catch {
    console.error("No se pudo conectar con Groq o leer su respuesta.");
    process.exitCode = 1;
  }
}