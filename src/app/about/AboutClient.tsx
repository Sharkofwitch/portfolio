"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  animate,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";

export interface AboutPhoto {
  src: string;
  alt: string;
  title: string;
  href: string;
}

export interface LeicaPanel extends AboutPhoto {
  lens: string;
  excerpt: string;
  location: string;
  year: string;
}

interface AboutClientProps {
  hero: AboutPhoto | null;
  campus: AboutPhoto | null;
  between: AboutPhoto | null;
  focus: AboutPhoto | null;
  leicaPanels: LeicaPanel[];
  photoCount: number;
  years: number;
}

const WHY_LINES = [
  "I started in October 2024 with a phone.",
  "Film taught me patience.",
  "The Leica taught me to stay.",
] as const;

const KICKER =
  "font-mono text-[10px] md:text-[11px] tracking-[0.3em] uppercase";

/* ---------------------------------- Hero --------------------------------- */

function HeroScene({
  hero,
  reduced,
}: {
  hero: AboutPhoto;
  reduced: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  /*
    Hero zoom (iteration 5): bisect the last two hero-only
    differences from the horizontal gallery panels, whose scaled
    next/image zooms paint in WKWebView-class browsers on this
    very page. Iteration 4 already copied the panels' image
    pattern exactly (next/image fill inside an absolute inset-0
    motion.div, transform scale 1.3 -> 1.02) and the hero still
    painted solid black in the device/WKWebView browser
    (402x812), so this iteration removes the two remaining
    differences:

    1. The full-hero shade gradient overlay (z-10) is gone.
       Headline legibility now comes from a subtle text-shadow
       on the kicker/headline/subtitle/hint instead of an
       overlay layer above the image.
    2. The pin anchoring matches the horizontal section's pin
       exactly: sticky top-0 with h-[100dvh] (was top-20 /
       calc(100dvh-5rem)). Content is padded pt-24 at the top,
       mirroring the panels, so nothing sits under the sticky
       site header.

    Five hero variants have now painted solid black in
    WKWebView only, while the image loaded and decoded fine
    and Safari/desktop Chromium painted every one: next/image
    + scale 1.6 under a full shade, plain <img> + composited
    scale wrapper, layout width/height 160% -> 102%, a CSS
    background-image with animated background-size, and the
    panels' own next/image + scale pattern. In every case the
    journey, horizontal, and focus-pull images painted in the
    same browser.

    Bisect logic if this still fails: the remaining suspect is
    the full-viewport sticky image itself, and the fallback is
    an inset-panel hero (photo as a panel inside the viewport
    instead of a full-bleed sticky layer).
  */
  const scale = useTransform(scrollYProgress, [0, 1], [1.3, 1.02]);
  /*
    Headline visibility is never gated on mid-progress: opacity is
    always 1 and the masked lines start only slightly lowered, so
    the headline is readable at progress 0 (first load AND after a
    reload with scroll restoration) and at every later progress.
    Motion comes from the block rising 24px -> 0 and the lines
    settling into their masks. Previously opacity/line transforms
    left the headline invisible after reload until ~2 pages of
    scrolling.
  */
  const metaY = useTransform(scrollYProgress, [0, 0.3], [24, 0]);
  const line1Y = useTransform(scrollYProgress, [0, 0.3], ["14%", "0%"]);
  const line2Y = useTransform(scrollYProgress, [0, 0.4], ["14%", "0%"]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.08], [0.85, 0]);

  const headline = (
    <>
      <p
        className={`${KICKER} text-accent [text-shadow:0_1px_3px_rgba(0,0,0,0.7),0_0_14px_rgba(0,0,0,0.55)]`}
      >
        Jakob Szarkowicz · Est. 2024
      </p>
      <h1 className="font-serif font-bold text-[13vw] sm:text-6xl md:text-7xl leading-[1.04] mt-4 [text-shadow:0_1px_12px_rgba(0,0,0,0.45)]">
        <span className="block overflow-hidden">
          {reduced ? (
            <span className="block">Capturing</span>
          ) : (
            <motion.span
              className="about-hero-line block will-change-transform"
              style={{ y: line1Y }}
            >
              Capturing
            </motion.span>
          )}
        </span>
        <span className="block overflow-hidden">
          {reduced ? (
            <span className="block">Modern Nostalgia</span>
          ) : (
            <motion.span
              className="about-hero-line block will-change-transform"
              style={{ y: line2Y }}
            >
              Modern Nostalgia
            </motion.span>
          )}
        </span>
      </h1>
      <p className="font-serif italic text-base md:text-lg opacity-90 mt-4 [text-shadow:0_1px_12px_rgba(0,0,0,0.45)]">
        Photographs and poems about light, time and memory.
      </p>
    </>
  );

  if (reduced) {
    return (
      <section className="relative h-[100dvh] overflow-hidden bg-[#131210] text-[#ECE8E0]">
        {/*
          Static next/image fill — the same image pattern the
          horizontal gallery uses (see the zoom note in the
          animated hero), minus the scale animation. No shade
          overlay (iteration 5); legibility comes from the
          headline's text-shadow.
        */}
        <div className="absolute inset-0 z-0">
          <Image
            src={hero.src}
            alt={hero.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div className="absolute z-20 left-6 right-6 md:left-16 bottom-40 pt-24">
          {headline}
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="about-scene relative h-[250vh]">
      {/*
        Iteration 5: the pin anchors exactly like the horizontal
        section's pin (sticky top-0, h-[100dvh]) instead of
        sticking below the header. Content carries pt-24 top
        padding, mirroring the panels, so the headline clears
        the sticky site header. Device verification confirmed
        the photo paints with this anchoring (and without the
        shade overlay) — do not revert either.

        Iteration 6: because the 100dvh pin starts below the
        in-flow header (~86px), its bottom sits one header
        height past the viewport bottom at scroll 0, which
        clipped the headline's last line and pushed the
        subtitle and SCROLL hint below the fold. The bottom
        offsets are raised by roughly that header height
        (meta bottom-40, hint bottom-28) so the full headline,
        subtitle, and hint are on screen at progress 0; once
        pinned, they simply sit a little higher. The kicker's
        text-shadow is strengthened for legibility over the
        bright sky. No overlay layers are reintroduced.
      */}
      <div className="about-pin sticky top-0 h-[100dvh] overflow-hidden bg-[#131210] text-[#ECE8E0]">
        {/*
          Horizontal-gallery image pattern (see the zoom note
          above): next/image fill inside an absolute inset-0
          motion.div whose transform scale animates 1.3 -> 1.02
          with scroll progress. The panels' identical structure
          (scale 1.22 -> 1.05) paints in WKWebView-class
          browsers; five hero variants did not, so iteration 5
          also removes the shade overlay and matches the panels'
          pin anchoring.
        */}
        <motion.div
          className="about-hero-img absolute inset-0 z-0"
          style={{ scale }}
        >
          <Image
            src={hero.src}
            alt={hero.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </motion.div>
        {/*
          No shade overlay (iteration 5): the full-hero gradient
          was one of the two remaining hero-only differences from
          the painting horizontal panels. Legibility comes from
          the headline/hint text-shadow instead.
        */}
        <motion.div
          className="about-hero-meta absolute z-20 left-6 right-6 md:left-16 bottom-40 pt-24"
          style={{ y: metaY }}
        >
          {headline}
        </motion.div>
        <motion.p
          aria-hidden="true"
          className="about-hero-hint absolute z-20 bottom-28 left-6 md:left-16 font-mono text-[9px] tracking-[0.3em] uppercase pointer-events-none [text-shadow:0_1px_12px_rgba(0,0,0,0.45)]"
          style={{ opacity: hintOpacity }}
        >
          Scroll
        </motion.p>
      </div>
    </section>
  );
}

/* -------------------------------- Marquee -------------------------------- */

function Marquee({ reduced }: { reduced: boolean }) {
  const segment = (
    <span className="font-mono text-[11px] tracking-[0.34em] uppercase whitespace-nowrap pr-4">
      Modern Nostalgia <span className="text-accent">·</span> Light{" "}
      <span className="text-accent">·</span> Time{" "}
      <span className="text-accent">·</span> Memory{" "}
      <span className="text-accent">·</span>{" "}
    </span>
  );
  const row = (
    <>
      {segment}
      {segment}
      {segment}
      {segment}
    </>
  );
  return (
    <div className="bg-[#131210] text-[#ECE8E0] overflow-hidden py-3.5 border-y border-white/10">
      {reduced ? (
        <p className="text-center">{segment}</p>
      ) : (
        <motion.div
          aria-hidden="true"
          className="flex w-max will-change-transform"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 24, ease: "linear", repeat: Infinity }}
        >
          <div className="flex">{row}</div>
          <div className="flex">{row}</div>
        </motion.div>
      )}
      <span className="sr-only">Modern Nostalgia — light, time, memory.</span>
    </div>
  );
}

/* ------------------------------ Word-by-word ------------------------------ */

function Word({
  progress,
  index,
  total,
  active,
  children,
}: {
  progress: MotionValue<number>;
  index: number;
  total: number;
  active: boolean;
  children: string;
}) {
  const opacity = useTransform(
    progress,
    [index / total, (index + 1) / total],
    [0.16, 1],
  );
  return (
    <motion.span
      className={`about-word ${active ? "text-accent" : ""}`}
      style={{ opacity }}
    >
      {children}
    </motion.span>
  );
}

function WordFill({
  photoCount,
  reduced,
}: {
  photoCount: number;
  reduced: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  // Start filling almost as soon as the scene pins (5% in) instead of
  // after a long empty lead-in, and finish just before it unpins.
  const fillProgress = useTransform(scrollYProgress, [0.05, 0.95], [0, 1]);
  const subOpacity = useTransform(fillProgress, [0.85, 1], [0, 1]);

  const words = WHY_LINES.flatMap((line) => line.split(" "));
  const total = words.length;
  const [active, setActive] = useState(-1);
  useMotionValueEvent(fillProgress, "change", (value) => {
    // At completion no word stays brass: the last word settles into
    // the finished colour like every other word.
    setActive(
      value >= 1 ? -1 : Math.min(total - 1, Math.floor(value * total)),
    );
  });

  const subline = `${photoCount} photographs, each with a poem. Paderborn, Olsztyn, Palma de Mallorca, Taipei.`;

  if (reduced) {
    return (
      <section className="px-6 py-28 md:py-36">
        <div className="max-w-3xl mx-auto">
          <p className={`${KICKER} text-accent`}>Why I photograph</p>
          <p className="font-serif font-bold text-3xl md:text-[40px] leading-[1.4] mt-6">
            {WHY_LINES.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
          <p className="text-[15px] leading-[1.8] opacity-80 mt-8 max-w-md">
            {subline}
          </p>
        </div>
      </section>
    );
  }

  let wordIndex = -1;
  return (
    <section ref={ref} className="about-scene relative h-[220vh]">
      <div className="about-pin sticky top-0 h-[100dvh] flex items-center px-6">
        <div className="max-w-3xl mx-auto w-full pt-16">
          <p className={`${KICKER} text-accent`}>Why I photograph</p>
          <p className="font-serif font-bold text-3xl md:text-[40px] leading-[1.4] mt-6">
            {WHY_LINES.map((line) => (
              <span key={line} className="block">
                {line.split(" ").map((word) => {
                  wordIndex += 1;
                  const i = wordIndex;
                  return (
                    <span key={`${line}-${i}`}>
                      <Word
                        progress={fillProgress}
                        index={i}
                        total={total}
                        active={i === active}
                      >
                        {word}
                      </Word>{" "}
                    </span>
                  );
                })}
              </span>
            ))}
          </p>
          <motion.p
            className="text-[15px] leading-[1.8] opacity-80 mt-8 max-w-md"
            style={{ opacity: subOpacity }}
          >
            {subline}
          </motion.p>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- Journey cards ------------------------------ */

interface JourneyCardData {
  kicker: string;
  title: string;
  text: string;
  image: AboutPhoto;
  caption: string;
  className: string;
  imageClassName?: string;
  // "portrait" renders the image in a centered 4/5 crop instead of the
  // default 16/9 wide crop (used for the profile portrait so the Leica T
  // in Jakob's hands stays in frame).
  imageLayout?: "wide" | "portrait";
}

function JourneyCard({
  card,
  progress,
  index,
  reduced,
}: {
  card: JourneyCardData;
  progress: MotionValue<number>;
  index: number;
  reduced: boolean;
}) {
  const scale = useTransform(
    progress,
    [0.15 + index * 0.35, 0.5 + index * 0.35],
    [1, 0.94],
  );
  // Dim covered cards with brightness, never opacity: a translucent
  // card lets the card beneath ghost through while it is covered.
  const filter = useTransform(
    progress,
    [0.15 + index * 0.35, 0.5 + index * 0.35],
    ["brightness(1)", "brightness(0.72)"],
  );
  const inner = (
    <>
      <p className={`${KICKER} opacity-80`}>{card.kicker}</p>
      <h3 className="font-serif font-bold text-2xl md:text-[28px] leading-tight mt-3">
        {card.title}
      </h3>
      <p className="text-[15px] leading-[1.75] mt-3">{card.text}</p>
      <figure className="mt-5">
        <div
          className={
            card.imageLayout === "portrait"
              ? "relative aspect-[4/5] w-full max-w-[340px] mx-auto overflow-hidden rounded-md"
              : "relative aspect-[16/9] overflow-hidden rounded-md"
          }
        >
          <Image
            src={card.image.src}
            alt={card.image.alt}
            fill
            sizes={
              card.imageLayout === "portrait"
                ? "(max-width: 768px) 340px, 340px"
                : "(max-width: 768px) 100vw, 640px"
            }
            className={`object-cover ${card.imageClassName ?? ""}`}
          />
        </div>
        <figcaption
          className={`font-mono text-[9px] tracking-[0.14em] uppercase opacity-60 mt-2.5 ${
            card.imageLayout === "portrait" ? "text-center" : ""
          }`}
        >
          {card.caption}
        </figcaption>
      </figure>
    </>
  );
  const cardClass = `rounded-md shadow-[0_14px_44px_rgba(28,26,23,0.16)] p-6 md:p-7 ${card.className}`;
  if (reduced) {
    return <article className={`${cardClass} mb-6`}>{inner}</article>;
  }
  return (
    <motion.article
      className={`about-card sticky top-24 md:top-28 mb-6 will-change-transform ${cardClass}`}
      style={index < 2 ? { scale, filter } : undefined}
    >
      {inner}
    </motion.article>
  );
}

function JourneyCards({
  cards,
  reduced,
}: {
  cards: JourneyCardData[];
  reduced: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  return (
    <section className="px-6 py-24 md:py-32">
      <div className="text-center">
        <p className={`${KICKER} text-accent`}>The Journey</p>
        <h2 className="font-serif font-bold text-3xl md:text-4xl leading-tight mt-4">
          Three cameras.
          <br />
          One way of seeing.
        </h2>
      </div>
      <div ref={ref} className="max-w-xl mx-auto mt-14">
        {cards.map((card, i) => (
          <JourneyCard
            key={card.title}
            card={card}
            progress={scrollYProgress}
            index={i}
            reduced={reduced}
          />
        ))}
      </div>
    </section>
  );
}

/* --------------------------- Horizontal gallery --------------------------- */

function PanelText({ panel }: { panel: LeicaPanel }) {
  return (
    <div className="md:w-[38%] shrink-0">
      <p className={`${KICKER} text-accent leading-[1.9]`}>
        Shot on Leica T
        <br />
        {panel.lens}
      </p>
      <h3 className="font-serif font-bold text-2xl md:text-[30px] leading-[1.18] mt-4">
        <Link href={panel.href} className="hover:text-accent transition-colors">
          {panel.title}
        </Link>
      </h3>
      <blockquote className="font-serif italic text-[15px] md:text-base leading-[1.75] mt-4">
        “{panel.excerpt}”
      </blockquote>
      <p className="font-mono text-[9px] tracking-[0.14em] uppercase opacity-55 mt-3">
        From the poem
      </p>
      <Link
        href={panel.href}
        className="inline-block mt-5 font-mono text-[10px] tracking-[0.18em] uppercase border-b border-accent pb-0.5 hover:text-accent transition-colors"
      >
        View photograph →
      </Link>
    </div>
  );
}

function HorizontalPanel({
  panel,
  progress,
  index,
  count,
}: {
  panel: LeicaPanel;
  progress: MotionValue<number>;
  index: number;
  count: number;
}) {
  const span = Math.max(1, count - 1);
  const local = useTransform(
    progress,
    [(index - 0.5) / span, (index + 0.5) / span],
    [0, 1],
  );
  const scale = useTransform(local, [0, 1], [1.22, 1.05]);
  const x = useTransform(local, [0, 1], [18, -18]);
  return (
    <article className="about-panel flex-none w-[100vw] h-full flex flex-col md:flex-row items-start md:items-center justify-center gap-6 md:gap-12 px-6 md:px-16 pt-24 md:pt-16 pb-16">
      <PanelText panel={panel} />
      <Link
        href={panel.href}
        className="relative block w-full md:flex-1 h-[34dvh] md:h-[58dvh] overflow-hidden rounded-md"
        aria-label={`View ${panel.title}`}
      >
        <motion.div
          className="absolute inset-0 will-change-transform"
          style={{ scale, x }}
        >
          <Image
            src={panel.src}
            alt={panel.alt}
            fill
            sizes="(max-width: 768px) 100vw, 55vw"
            className="object-cover"
          />
        </motion.div>
        <span className="absolute left-3 bottom-3 bg-[#131210]/85 text-[#ECE8E0] font-mono text-[9px] tracking-[0.12em] uppercase px-2 py-1 rounded-sm">
          {panel.location} · {panel.year}
        </span>
      </Link>
    </article>
  );
}

function HorizontalGallery({
  panels,
  reduced,
}: {
  panels: LeicaPanel[];
  reduced: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const x = useTransform(
    scrollYProgress,
    [0, 1],
    ["0vw", `-${(panels.length - 1) * 100}vw`],
  );

  if (panels.length === 0) return null;

  if (reduced) {
    return (
      <section className="bg-[#131210] text-[#ECE8E0] px-6 py-24">
        <div className="max-w-5xl mx-auto space-y-20">
          {panels.map((panel) => (
            <article
              key={panel.title}
              className="grid md:grid-cols-[38%_1fr] gap-8 items-center"
            >
              <PanelText panel={panel} />
              <Link
                href={panel.href}
                className="relative block aspect-[16/10] overflow-hidden rounded-md"
                aria-label={`View ${panel.title}`}
              >
                <Image
                  src={panel.src}
                  alt={panel.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 55vw"
                  className="object-cover"
                />
                <span className="absolute left-3 bottom-3 bg-[#131210]/85 text-[#ECE8E0] font-mono text-[9px] tracking-[0.12em] uppercase px-2 py-1 rounded-sm">
                  {panel.location} · {panel.year}
                </span>
              </Link>
            </article>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="about-scene relative h-[450vh]">
      <div className="about-pin about-hpin sticky top-0 h-[100dvh] overflow-hidden bg-[#131210] text-[#ECE8E0]">
        <motion.div
          className="about-track flex h-full will-change-transform"
          style={{ x }}
        >
          {panels.map((panel, i) => (
            <HorizontalPanel
              key={panel.title}
              panel={panel}
              progress={scrollYProgress}
              index={i}
              count={panels.length}
            />
          ))}
        </motion.div>
        <div
          aria-hidden="true"
          className="absolute left-6 right-6 md:left-16 md:right-16 bottom-6 h-[2px] bg-white/15"
        >
          <motion.div
            className="h-full bg-accent origin-left"
            style={{ scaleX: scrollYProgress }}
          />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------- Focus pull ------------------------------- */

function FocusPull({
  focus,
  reduced,
}: {
  focus: AboutPhoto;
  reduced: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  // Ease-out over the first 85% of the scroll range: sharpening is
  // gradual throughout instead of staying blurred until the end and
  // then snapping into focus.
  const eased = useTransform(scrollYProgress, (value) => {
    const t = Math.min(1, Math.max(0, value / 0.85));
    return 1 - (1 - t) * (1 - t);
  });
  const filter = useTransform(eased, [0, 1], ["blur(14px)", "blur(0px)"]);
  const scale = useTransform(eased, [0, 1], [1.06, 1]);

  const text = (
    <>
      <p className={`${KICKER} text-accent`}>On Film</p>
      <h2 className="font-serif font-bold text-3xl md:text-4xl mt-4">
        Focus takes time.
      </h2>
      <p className="text-[15px] leading-[1.8] opacity-85 mt-4 max-w-md">
        Manual focus, no preview. On the Yashica I learned that sharpness
        is earned, not given. Scroll, and watch the frame find its focus
        the way I had to.
      </p>
    </>
  );
  const caption = (
    <figcaption className="font-mono text-[9px] tracking-[0.14em] uppercase opacity-60 mt-3">
      Where the Light Falls Soft · Düsseldorf · 2025 · Yashica FX-1
    </figcaption>
  );

  if (reduced) {
    return (
      <section className="px-6 py-24 md:py-32">
        <div className="max-w-3xl mx-auto">
          {text}
          <figure className="mt-8">
            <div className="relative aspect-[16/9] overflow-hidden rounded-md">
              <Image
                src={focus.src}
                alt={focus.alt}
                fill
                sizes="(max-width: 768px) 100vw, 900px"
                className="object-cover"
              />
            </div>
            {caption}
          </figure>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="about-scene relative h-[200vh]">
      <div className="about-pin sticky top-0 h-[100dvh] flex items-center px-6">
        <div className="max-w-3xl mx-auto w-full pt-16">
          {text}
          <figure className="mt-8">
            <div className="relative aspect-[16/9] overflow-hidden rounded-md">
              <motion.div
                className="about-focus-img absolute inset-0 will-change-[filter,transform]"
                style={{ filter, scale }}
              >
                <Image
                  src={focus.src}
                  alt={focus.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 900px"
                  className="object-cover"
                />
              </motion.div>
            </div>
            {caption}
          </figure>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------- Closing -------------------------------- */

function CountUp({ value, reduced }: { value: number; reduced: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (reduced || !inView) return;
    const controls = animate(0, value, {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value, reduced]);

  return <span ref={ref}>{display.toLocaleString("en-US")}</span>;
}

function Closing({
  photoCount,
  years,
  reduced,
}: {
  photoCount: number;
  years: number;
  reduced: boolean;
}) {
  const stats = [
    { value: 1248, label: "Frames taken" },
    { value: photoCount, label: "Photographs" },
    { value: 3, label: "Cameras" },
    { value: years, label: "Years" },
  ];
  return (
    <section className="px-6 py-24 md:py-32 text-center">
      <p className={`${KICKER} text-accent`}>In Numbers</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-2xl mx-auto mt-10">
        {stats.map((stat) => (
          <div key={stat.label}>
            <p className="font-serif font-bold text-3xl md:text-4xl">
              <CountUp value={stat.value} reduced={reduced} />
            </p>
            <p className="font-mono text-[9px] tracking-[0.18em] uppercase opacity-60 mt-2">
              {stat.label}
            </p>
          </div>
        ))}
      </div>
      <blockquote className="font-serif italic text-lg md:text-xl leading-[1.9] max-w-xl mx-auto mt-16">
        “The sun lowers itself like a slow, deliberate blade… it stands in
        for every version of us that once stood upright and breathing.”
      </blockquote>
      <p className="font-mono text-[9px] tracking-[0.14em] uppercase opacity-55 mt-4">
        From “Effigy at the Edge of Day”
      </p>
      <div className="mt-12 flex flex-wrap justify-center gap-3">
        <Link
          href="/gallery"
          className="font-mono text-[11px] tracking-[0.16em] uppercase px-6 py-3 rounded-full bg-accent text-[#131210] hover:opacity-85 transition-opacity"
        >
          Browse the photographs
        </Link>
        <Link
          href="/contact"
          className="font-mono text-[11px] tracking-[0.16em] uppercase px-6 py-3 rounded-full border border-foreground/30 hover:border-accent hover:text-accent transition-colors"
        >
          Get in touch
        </Link>
      </div>
    </section>
  );
}

/* ---------------------------------- Page ---------------------------------- */

const NOSCRIPT_CSS = `
.about-scene{height:auto!important}
.about-pin{position:relative!important;height:auto!important;min-height:92dvh}
.about-hpin{min-height:0!important}
.about-hero-line{transform:none!important}
.about-hero-img{transform:none!important}
.about-hero-meta{opacity:1!important}
.about-hero-hint{display:none!important}
.about-word{opacity:1!important}
.about-track{flex-direction:column!important;transform:none!important;height:auto!important}
.about-panel{width:100%!important;height:auto!important}
.about-focus-img{filter:none!important;transform:none!important}
.about-card{transform:none!important;opacity:1!important;filter:none!important}
`;

export default function AboutClient({
  hero,
  campus,
  between,
  focus,
  leicaPanels,
  photoCount,
  years,
}: AboutClientProps) {
  const reduced = useReducedMotion() ?? false;

  const cards: JourneyCardData[] = [
    {
      kicker: "October 2024",
      title: "iPhone 16 Pro",
      text: "My first frames were made with a phone. Nothing to hide behind — just composition, light, and learning to wait until a scene settles.",
      image: {
        src: "/api/photos/profile.jpg",
        alt: "Portrait of Jakob Szarkowicz holding the Leica T (Typ 701)",
        title: "Jakob Szarkowicz",
        href: "/about",
      },
      caption: "Jakob Szarkowicz",
      className: "bg-[#ECE7DB] text-[#1C1A17]",
      // Portrait crop (4/5, as on the previous About page) so both
      // Jakob's face and the Leica T in his hands stay in frame; the
      // 16/9 crop cut the camera off below the frame.
      imageLayout: "portrait",
      imageClassName: "object-center",
    },
    {
      kicker: "January 2025",
      title: "Yashica FX-1",
      text: "A film camera from 1970. Thirty-six frames per roll, no screen to check afterwards. Every shot costs something, so every shot has to mean something.",
      image: campus ?? {
        src: "/api/photos/profile.jpg",
        alt: "Jakob Szarkowicz portrait",
        title: "Jakob Szarkowicz",
        href: "/about",
      },
      caption: "Campus Light · Paderborn · 2025 · Yashica FX-1",
      className: "bg-[#2A2825] text-[#ECE8E0]",
    },
    {
      kicker: "Today",
      title: "Leica T (Typ 701)",
      text: "My primary camera now. Digital, but slow by design — and most of these photographs were made with Yashica lenses older than I am.",
      image: between ?? {
        src: "/api/photos/profile.jpg",
        alt: "Jakob Szarkowicz portrait",
        title: "Jakob Szarkowicz",
        href: "/about",
      },
      caption: "Between the Lights · Taipei · 2026 · Leica T",
      className: "bg-accent text-[#131210]",
    },
  ];

  return (
    <div>
      <noscript>
        <style>{NOSCRIPT_CSS}</style>
      </noscript>
      {hero ? (
        <HeroScene hero={hero} reduced={reduced} />
      ) : (
        <section className="px-6 pt-20 text-center">
          <p className={`${KICKER} text-accent`}>Jakob Szarkowicz · Est. 2024</p>
          <h1 className="font-serif font-bold text-5xl mt-4">
            Capturing Modern Nostalgia
          </h1>
        </section>
      )}
      <Marquee reduced={reduced} />
      <WordFill photoCount={photoCount} reduced={reduced} />
      <JourneyCards cards={cards} reduced={reduced} />
      <HorizontalGallery panels={leicaPanels} reduced={reduced} />
      {focus ? <FocusPull focus={focus} reduced={reduced} /> : null}
      <Closing photoCount={photoCount} years={years} reduced={reduced} />
    </div>
  );
}
