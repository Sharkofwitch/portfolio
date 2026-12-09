"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AiOutlineInstagram } from "react-icons/ai";

const NAV_LINKS = [
  { path: "/gallery", label: "Gallery" },
  { path: "/about", label: "About" },
  { path: "/contact", label: "Contact" },
] as const;

function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  // Sync with the class the pre-paint script set on <html>.
  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("szark-theme", next ? "dark" : "light");
    } catch {
      // Storage unavailable (private mode etc.) — theme still applies
      // for this visit.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      className="p-2 -m-2 opacity-80 hover:opacity-100 hover:text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
    >
      {isDark ? (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      )}
    </button>
  );
}

/**
 * zeiPAD-style header: hamburger left, centered wordmark, theme toggle
 * and Instagram right. Navigation lives in a slide-in drawer so the
 * first screen belongs to the photographs.
 */
export default function Header() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Close the drawer when the route changes.
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Close on Escape and lock body scroll while the drawer is open.
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [drawerOpen]);

  const isActive = (path: string) =>
    path === "/gallery"
      ? pathname.startsWith("/gallery")
      : pathname === path;

  return (
    <>
      <header className="sticky top-0 z-40 bg-background border-b border-foreground/10 safe-top">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center px-6 md:px-10 pt-6 pb-4">
          {/* Menu button */}
          <div>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              className="p-2 -m-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            >
              <span className="relative block w-[22px] h-[14px]" aria-hidden="true">
                <span className="absolute left-0 right-0 top-0 h-[2px] bg-current rounded-full" />
                <span className="absolute left-0 right-0 top-[6px] h-[2px] bg-current rounded-full" />
                <span className="absolute left-0 right-0 top-[12px] h-[2px] bg-current rounded-full" />
              </span>
            </button>
          </div>

          {/* Wordmark */}
          <Link
            href="/"
            aria-label="szark.org — home"
            className="text-center leading-none focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          >
            <span className="font-serif text-[29px] font-bold tracking-[0.01em]">
              szark
              <span className="font-sans text-[11px] font-medium tracking-[0.22em] align-top ml-[3px] opacity-65">
                .ORG
              </span>
            </span>
            <span className="block text-[7.5px] tracking-[0.34em] mt-[5px] opacity-60">
              BY JAKOB SZARKOWICZ
            </span>
          </Link>

          {/* Theme toggle + Instagram */}
          <div className="flex items-center justify-end gap-5">
            <ThemeToggle />
            <a
              href="https://instagram.com/szark_org"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram (@szark_org)"
              className="p-2 -m-2 opacity-80 hover:opacity-100 hover:text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            >
              <AiOutlineInstagram size={20} aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      {/* Drawer backdrop */}
      <div
        aria-hidden="true"
        onClick={() => setDrawerOpen(false)}
        className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 ${
          drawerOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Slide-in navigation drawer */}
      <nav
        aria-label="Main navigation"
        aria-hidden={!drawerOpen}
        className={`fixed inset-y-0 left-0 z-50 w-[300px] max-w-[82vw] bg-surface shadow-2xl transition-transform duration-300 ease-out ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close menu"
          className="absolute top-6 left-6 p-2 -m-2 text-lg leading-none focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
        >
          ✕
        </button>
        <div className="pt-24 px-9 flex flex-col">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              tabIndex={drawerOpen ? 0 : -1}
              className={`font-serif text-3xl font-bold mb-11 w-fit focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 ${
                isActive(item.path)
                  ? "border-b-2 border-accent pb-1"
                  : "hover:text-accent transition-colors"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <a
            href="https://instagram.com/szark_org"
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={drawerOpen ? 0 : -1}
            className="mt-6 text-[11px] tracking-[0.2em] uppercase opacity-55 hover:opacity-100 hover:text-accent transition-colors w-fit"
          >
            Instagram · @szark_org
          </a>
        </div>
      </nav>
    </>
  );
}
