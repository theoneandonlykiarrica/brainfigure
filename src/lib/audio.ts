import { z } from "zod";

export const MAX_AUDIO_BYTES = 5_000_000;
export const MAX_RECORDING_SECONDS = 180;
export const audioInput = z.object({
  base64: z
    .string()
    .min(1)
    .max(Math.ceil(MAX_AUDIO_BYTES / 3) * 4)
    .regex(/^[A-Za-z0-9+/]+={0,2}$/),
  mime: z.enum(["audio/webm", "audio/mp4", "audio/ogg", "audio/wav"]),
});

export function supportedRecordingType() {
  return ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus"].find(
    (type) => MediaRecorder.isTypeSupported(type),
  );
}

export async function encodeRecording(blob: Blob) {
  if (!blob.size || blob.size > MAX_AUDIO_BYTES)
    throw new Error("This recording is empty or too large. Record a shorter answer.");
  const mime = blob.type.split(";")[0];
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Couldn't read your recording."));
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result.split(",")[1] ?? "")
        : reject(new Error("Couldn't read your recording."));
    reader.readAsDataURL(blob);
  });
  return audioInput.parse({ base64, mime });
}
