import Link from "next/link";

/**
 * One-line footer: wordmark, two links, copyright — centered, with
 * generous air above it. No columns, no gradient.
 */
export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto pt-[90px] pb-12 px-6 text-center safe-bottom">
      <Link
        href="/"
        className="font-serif text-xl font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
      >
        szark.org
      </Link>
      <div className="mt-4 text-[11px] tracking-[0.18em] uppercase opacity-65 leading-[2.1]">
        <a
          href="https://instagram.com/szark_org"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-accent transition-colors"
        >
          Instagram
        </a>
        <span aria-hidden="true"> · </span>
        <Link href="/contact" className="hover:text-accent transition-colors">
          Contact
        </Link>
        <span aria-hidden="true"> · </span>
        <Link href="/legal" className="hover:text-accent transition-colors">
          Imprint &amp; Privacy
        </Link>
        <br />© {currentYear} Jakob Szarkowicz
      </div>
    </footer>
  );
}
