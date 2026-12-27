/** Reject empty answers and obvious prompt headings returned as study cards. */
export function isUsableGeneratedCard(card: { front: string; back: string }): boolean {
  const front = card.front.trim();
  const back = card.back.trim();
  const placeholder = /^(none|null|undefined|n\/a|not applicable|no answer)[.!]?$/i;
  const promptHeading =
    /^(existing cards to avoid repeating|course materials|response schema|json schema)\s*[:.]?$/i;
  return Boolean(
    front &&
    back &&
    !placeholder.test(front) &&
    !placeholder.test(back) &&
    !promptHeading.test(front),
  );
}
