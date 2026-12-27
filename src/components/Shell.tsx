import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  Moon,
  Sun,
  Flame,
  House,
  Library,
  ChartNoAxesCombined,
  Settings2,
  Plus,
  Code2,
} from "lucide-react";
import { useDark, toggleDark } from "@/lib/theme";
import { useStreak } from "@/lib/streak";
import { BrandMark, ChevronPattern } from "./Brand";

const navigation = [
  { view: "home", label: "Overview", icon: House },
  { view: "library", label: "Deck library", icon: Library },
  { view: "code", label: "Code practice", icon: Code2 },
  { view: "progress", label: "Progress", icon: ChartNoAxesCombined },
  { view: "settings", label: "Settings", icon: Settings2 },
] as const;

function Navigation({ mobile = false }: { mobile?: boolean }) {
  const location = useRouterState({ select: (s) => s.location });
  const view = (location.search as Record<string, unknown>)["view"] ?? "home";
  return (
    <nav aria-label="Main navigation" className={mobile ? "mobile-nav" : "side-nav"}>
      {navigation.map(({ view: target, label, icon: Icon }) => {
        const active =
          (location.pathname === "/" && view === target) ||
          (target === "library" &&
            ["/decks/", "/study/", "/quiz/", "/practice/"].some((prefix) =>
              location.pathname.startsWith(prefix),
            ));
        return (
          <Link
            key={target}
            to="/"
            search={{ view: target }}
            aria-current={active ? "page" : undefined}
            className={`nav-item ${active ? "is-active" : ""}`}
          >
            <Icon className="size-5 shrink-0" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function HeaderTools() {
  const dark = useDark();
  const streak = useStreak();
  return (
    <div className="flex items-center gap-3">
      {streak && streak.streak > 0 && (
        <span
          className="streak-pill"
          title={streak.studiedToday ? "Studied today" : "Study today to keep your streak"}
        >
          <Flame className="size-4" /> {streak.streak} day{streak.streak === 1 ? "" : "s"}
        </span>
      )}
      <button
        type="button"
        onClick={toggleDark}
        className="icon-button"
        aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      >
        {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
      </button>
    </div>
  );
}

export function Shell({ children, narrow }: { children: ReactNode; narrow?: boolean }) {
  return (
    <div className="workspace">
      <aside className="workspace-sidebar">
        <Link to="/" search={{ view: "home" }} className="brand-link">
          <span className="brand-mark">
            <BrandMark className="size-8" />
          </span>
          <span>BrainFigure</span>
        </Link>
        <p className="sidebar-label">Study workspace</p>
        <Navigation />
        <Link to="/new" className="sidebar-create">
          <Plus className="size-5" /> Create a deck
        </Link>
        <div className="sidebar-art" aria-hidden="true">
          <ChevronPattern className="absolute inset-0" />
          <span className="sidebar-art-mark">
            <BrandMark className="size-8" />
          </span>
        </div>
      </aside>
      <div className="workspace-main">
        <header className="workspace-header">
          <Link to="/" search={{ view: "home" }} className="brand-link mobile-brand">
            <span className="brand-mark">
              <BrandMark className="size-7" />
            </span>
            <span>BrainFigure</span>
          </Link>
          <span className="header-caption">Personal study workspace</span>
          <HeaderTools />
        </header>
        <main className={`workspace-content ${narrow ? "content-narrow" : ""}`}>{children}</main>
      </div>
      <Navigation mobile />
    </div>
  );
}

export function Loading() {
  return (
    <div role="status" className="py-24 text-center text-muted-foreground">
      Opening your study space…
    </div>
  );
}

export function MissingDeck() {
  return (
    <div className="py-24 text-center">
      <p className="font-serif text-2xl">We couldn't find that deck.</p>
      <Link
        to="/"
        search={{ view: "library" }}
        className="mt-4 inline-block text-primary underline underline-offset-4"
      >
        Back to library
      </Link>
    </div>
  );
}
