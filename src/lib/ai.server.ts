// Local OpenAI-compatible AI client (Ollama/LM Studio). Validates JSON via callers.
const LOCAL_AI_BASE_URL = process.env["LOCAL_AI_BASE_URL"] ?? "http://localhost:11434/v1";
const LOCAL_AI_MODEL = process.env["LOCAL_AI_MODEL"] ?? "qwen3:4b-instruct";
const LOCAL_AI_API_KEY = process.env["LOCAL_AI_API_KEY"] ?? "local";

type Content =
  | { type: "input_text"; text: string }
  | { type: "input_image"; image_url: string; detail: "auto" };

export async function generateJson<T>(opts: {
  instructions: string;
  content: Content[];
  name: string;
  schema: Record<string, unknown>;
}): Promise<{ data: T } | { error: string }> {
  try {
    const messages = [
      { role: "system", content: opts.instructions },
      {
        role: "user",
        content: opts.content.map((c) =>
          c.type === "input_text" ? { type: "text", text: c.text } : { type: "image_url", image_url: { url: c.image_url } },
        ),
      },
    ];
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 120000);
    const res = await fetch(`${LOCAL_AI_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${LOCAL_AI_API_KEY}` },
      body: JSON.stringify({
        model: LOCAL_AI_MODEL,
        messages,
        response_format: { type: "json_object" },
        stream: false,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return { error: `Local model error (${res.status}).` };
    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = json.choices?.[0]?.message?.content ?? "";
    return { data: JSON.parse(text) as T };
  } catch (e) {
    console.error("Local AI error", e);
    return { error: "Something went wrong while generating. Is the local model running?" };
  }
}
