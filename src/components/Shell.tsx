import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Moon, Sun, Flame } from "lucide-react";
import { useDark, toggleDark } from "@/lib/theme";
import { useStreak } from "@/lib/streak";

function HeaderTools() {
  const dark = useDark();
  const s = useStreak();
  return (
    <div className="flex shrink-0 items-center gap-2">
      {s && s.streak > 0 && (
        <span
          className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-3 py-1 text-sm font-medium"
          title={s.studiedToday ? "You studied today" : "Study today to keep your streak"}
        >
          <Flame className={`size-4 ${s.studiedToday ? "text-warning" : "text-muted-foreground"}`} />
          {s.streak} day{s.streak === 1 ? "" : "s"}
        </span>
      )}
      <button
        type="button"
        onClick={toggleDark}
        aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
        className="grid size-9 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
      >
        {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
      </button>
    </div>
  );
}

export function Shell({ children, narrow }: { children: ReactNode; narrow?: boolean }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/70">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-primary font-serif text-lg text-primary-foreground">
              B
            </span>
            <span className="font-serif text-xl font-semibold tracking-tight">BrainFigure</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-muted-foreground md:block">Study a little, every day.</span>
            <HeaderTools />
          </div>
        </div>
      </header>
      <main className={`mx-auto px-5 py-8 sm:py-12 ${narrow ? "max-w-2xl" : "max-w-5xl"}`}>{children}</main>
    </div>
  );
}

export function Loading() {
  return <div className="py-24 text-center text-muted-foreground">Opening your study space…</div>;
}

export function MissingDeck() {
  return (
    <div className="py-24 text-center">
      <p className="font-serif text-2xl">We couldn't find that deck.</p>
      <Link to="/" className="mt-4 inline-block text-primary underline underline-offset-4">
        Back to my decks
      </Link>
    </div>
  );
}
