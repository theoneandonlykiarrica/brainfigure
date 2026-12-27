import { useEffect, useRef, useState } from "react";
import { MAX_AUDIO_BYTES, MAX_RECORDING_SECONDS, supportedRecordingType } from "@/lib/audio";

export function useRecording() {
  const [status, setStatus] = useState<"idle" | "requesting" | "recording" | "ready">("idle");
  const [seconds, setSeconds] = useState(0);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const media = useRef<MediaStream | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (recorder.current) {
        recorder.current.onstop = null;
        recorder.current.ondataavailable = null;
        if (recorder.current.state !== "inactive") recorder.current.stop();
      }
      media.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    if (!blob) {
      setUrl("");
      return;
    }
    const next = URL.createObjectURL(blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [blob]);

  useEffect(() => {
    if (status !== "recording") return;
    const started = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - started) / 1000);
      setSeconds(elapsed);
      if (elapsed >= MAX_RECORDING_SECONDS && recorder.current?.state === "recording")
        recorder.current.stop();
    }, 250);
    return () => window.clearInterval(timer);
  }, [status]);

  async function start() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError(
        "Recording isn't available in this browser. Open in Safari or Chrome, or type your answer.",
      );
      return;
    }
    setStatus("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      media.current = stream;
      const mimeType = supportedRecordingType();
      const next = new MediaRecorder(stream, {
        ...(mimeType ? { mimeType } : {}),
        audioBitsPerSecond: 96_000,
      });
      recorder.current = next;
      const chunks: Blob[] = [];
      let size = 0;
      next.ondataavailable = (event) => {
        if (!event.data.size) return;
        chunks.push(event.data);
        size += event.data.size;
        if (size > MAX_AUDIO_BYTES && next.state === "recording") next.stop();
      };
      next.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        if (!alive.current) return;
        const recording = new Blob(chunks, {
          type: next.mimeType || chunks[0]?.type || "audio/webm",
        });
        if (!recording.size || recording.size > MAX_AUDIO_BYTES) {
          setError("Recording was empty or too large. Try a shorter answer.");
          setStatus("idle");
          return;
        }
        setBlob(recording);
        setStatus("ready");
      };
      next.onerror = () => {
        stream.getTracks().forEach((track) => track.stop());
        if (alive.current) {
          setError("The microphone stopped. Try again or type your answer.");
          setStatus("idle");
        }
      };
      setBlob(null);
      setSeconds(0);
      next.start(1000);
      setStatus("recording");
    } catch (failure) {
      media.current?.getTracks().forEach((track) => track.stop());
      if (!alive.current) return;
      setStatus("idle");
      setError(
        failure instanceof DOMException && failure.name === "NotAllowedError"
          ? "Microphone permission was denied. Allow microphone access in your browser, or type your answer."
          : "Couldn't open the microphone. Check your microphone and try again, or type your answer.",
      );
    }
  }

  function stop() {
    if (recorder.current?.state === "recording") recorder.current.stop();
  }
  function reset() {
    setBlob(null);
    setSeconds(0);
    setStatus("idle");
    setError("");
  }
  return { start, stop, reset, status, seconds, blob, url, error };
}
