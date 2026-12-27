import { acquireModelRequest } from "./request-budget.server";
// Local OpenAI-compatible AI client (Ollama/LM Studio).
const LOCAL_AI_BASE_URL = process.env["LOCAL_AI_BASE_URL"] ?? "http://localhost:11434/v1";
const LOCAL_AI_MODEL = process.env["LOCAL_AI_MODEL"] ?? "qwen3:4b-instruct";
const LOCAL_AI_API_KEY = process.env["LOCAL_AI_API_KEY"] ?? "local";

type Content =
  { type: "input_text"; text: string } | { type: "input_image"; image_url: string; detail: "auto" };

export async function generateJson<T>(opts: {
  instructions: string;
  content: Content[];
  name: string;
  schema: Record<string, unknown>;
}): Promise<{ data: T } | { error: string }> {
  const release = acquireModelRequest();
  if (!release) return { error: "The study model is busy. Please try again shortly." };
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const messages = [
      {
        role: "system",
        content:
          opts.instructions +
          " Respond ONLY with valid JSON matching this schema: " +
          JSON.stringify(opts.schema),
      },
      {
        role: "user",
        content: opts.content.map((c) =>
          c.type === "input_text"
            ? { type: "text", text: c.text }
            : { type: "image_url", image_url: { url: c.image_url } },
        ),
      },
    ];
    const controller = new AbortController();
    timer = setTimeout(() => controller.abort(), 120000);
    const body = (rf: boolean) =>
      JSON.stringify({
        model: LOCAL_AI_MODEL,
        messages,
        ...(rf ? { response_format: { type: "json_object" } } : {}),
        stream: false,
      });
    let res = await fetch(`${LOCAL_AI_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${LOCAL_AI_API_KEY}` },
      body: body(true),
      signal: controller.signal,
    });
    if (!res.ok) {
      await res.text();
      console.error("Local model error", res.status);
      res = await fetch(`${LOCAL_AI_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${LOCAL_AI_API_KEY}`,
        },
        body: body(false),
        signal: controller.signal,
      });
    }
    if (!res.ok) {
      await res.text();
      console.error("Local model error", res.status);
      return { error: `Local model error (${res.status}).` };
    }
    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    let text = json.choices?.[0]?.message?.content ?? "";
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) return { error: "Model did not return JSON." };
    text = m[0];
    try {
      return { data: JSON.parse(text) as T };
    } catch {
      return { error: "Model returned invalid JSON." };
    }
  } catch (e) {
    console.error("Local AI request failed");
    return { error: "Something went wrong while generating. Is the local model running?" };
  } finally {
    if (timer) clearTimeout(timer);
    release();
  }
}
