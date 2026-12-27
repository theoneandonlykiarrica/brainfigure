import { acquireModelRequest } from "./request-budget.server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { generateJson } from "./ai.server";
import { audioInput, MAX_AUDIO_BYTES } from "./audio";
import {
  canRevealExplanation,
  checkedFeedback,
  gradingSchema,
  oralInput,
  ORAL_GRADING_RULES,
} from "./oral";

export const transcribeAnswer = createServerFn({ method: "POST" })
  .inputValidator((value) => audioInput.parse(value))
  .handler(async ({ data }) => {
    const release = acquireModelRequest();
    if (!release) return { text: "", error: "The study service is busy. Try again shortly." };
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const base = process.env["LOCAL_WHISPER_URL"] ?? "http://localhost:8080";
      const binary = atob(data.base64);
      if (!binary.length || binary.length > MAX_AUDIO_BYTES)
        return { text: "", error: "Record a shorter answer and try again." };
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      const ext = data.mime.split("/")[1] || "webm";
      const form = new FormData();
      form.append("file", new Blob([bytes], { type: data.mime }), `answer.${ext}`);
      form.append("response_format", "json");
      const controller = new AbortController();
      timer = setTimeout(() => controller.abort(), 60000);
      const res = await fetch(`${base}/inference`, {
        method: "POST",
        body: form,
        signal: controller.signal,
      });
      if (!res.ok)
        return {
          text: "",
          error: "Couldn't transcribe this recording. You can retry or type your answer.",
        };
      const json = (await res.json()) as { text?: string };
      const text = (json.text ?? "").trim();
      return {
        text,
        error: text ? null : "No speech was detected. Try again or type your answer.",
      };
    } catch {
      return {
        text: "",
        error: "Local Whisper not running or the recording is invalid. Type your answer or retry.",
      };
    } finally {
      if (timer) clearTimeout(timer);
      release();
    }
  });

export const gradeOralAnswer = createServerFn({ method: "POST" })
  .inputValidator((value) => oralInput.parse(value))
  .handler(async ({ data }) => {
    const result = await generateJson<unknown>({
      name: "oral_feedback",
      instructions: ORAL_GRADING_RULES,
      content: [{ type: "input_text", text: JSON.stringify(data) }],
      schema: z.toJSONSchema(gradingSchema),
    });
    if ("error" in result) return { feedback: null, error: result.error };
    try {
      const feedback = checkedFeedback(result.data, data);
      return {
        feedback: {
          ...feedback,
          referenceAnswer: canRevealExplanation(data) ? feedback.referenceAnswer : "",
        },
        error: null,
      };
    } catch {
      return {
        feedback: null,
        error:
          "The feedback couldn't be verified against your guide. Your answer is still here; you can try again.",
      };
    }
  });
