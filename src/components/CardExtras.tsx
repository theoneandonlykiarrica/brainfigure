import type { Card } from "@/lib/decks";

/** Example (code or text) and diagram shown with a card's answer. */
export function CardExtras({
  card,
  compact,
}: {
  card: Pick<Card, "example" | "exampleKind" | "image" | "front">;
  compact?: boolean;
}) {
  if (!card.example && !card.image) return null;
  return (
    <div className="mt-3 w-full space-y-3 text-left">
      {card.example &&
        (card.exampleKind === "code" ? (
          <pre className="max-h-56 overflow-auto rounded-xl bg-foreground/90 p-3 font-mono text-xs leading-relaxed text-background sm:text-sm">
            <code>{card.example}</code>
          </pre>
        ) : (
          <p className="rounded-xl border-l-4 border-primary bg-background/60 px-3 py-2 text-sm">
            <span className="font-medium">Example: </span>
            {card.example}
          </p>
        ))}
      {card.image && (
        <img
          src={card.image}
          alt={`Diagram for: ${card.front}`}
          className={`mx-auto rounded-lg border border-border bg-card object-contain ${compact ? "max-h-40" : "max-h-72"}`}
        />
      )}
    </div>
  );
}
