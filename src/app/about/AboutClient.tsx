"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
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
  const pinRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  /*
    Background-image zoom (iteration 3). Three previous attempts
    painted solid black in WKWebView-class browsers while the image
    loaded and decoded fine; all three shared one trait — an
    oversized (160%) image layer inside the sticky pin, first via
    transform scale, then via layout width/height. This version has
    no <img> and no oversized layer at all: a plain inset-0 div
    whose CSS background-size animates 160% -> 102%.

    A single-axis percentage only covers in one orientation, so the
    axis is chosen from measured aspects: container aspect below
    image aspect means cover is height-driven ("auto X%"), otherwise
    width-driven ("X% auto"). The image's natural aspect is measured
    from a preload (stored photo dimensions are unreliable defaults).
    Until both aspects are known the size stays "cover", so the
    first paint is always a correct, fully-covering frame.
  */
  const [imageAspect, setImageAspect] = useState<number | null>(null);
  const [containerAspect, setContainerAspect] = useState<number | null>(null);
  useEffect(() => {
    const img = new window.Image();
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        setImageAspect(img.naturalWidth / img.naturalHeight);
      }
    };
    img.src = hero.src;
  }, [hero.src]);
  useEffect(() => {
    const measure = () => {
      const el = pinRef.current;
      if (el && el.clientHeight > 0) {
        setContainerAspect(el.clientWidth / el.clientHeight);
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  const zoom = useTransform(scrollYProgress, [0, 1], [160, 102]);
  const bgSizeHeight = useMotionTemplate`auto ${zoom}%`;
  const bgSizeWidth = useMotionTemplate`${zoom}% auto`;
  const bgSize =
    imageAspect === null || containerAspect === null
      ? "cover"
      : containerAspect < imageAspect
        ? bgSizeHeight
        : bgSizeWidth;
  const heroBackground = {
    backgroundImage: `url("${hero.src}")`,
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  } as const;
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
      <p className={`${KICKER} text-accent`}>Jakob Szarkowicz · Est. 2024</p>
      <h1 className="font-serif font-bold text-[13vw] sm:text-6xl md:text-7xl leading-[1.04] mt-4">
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
      <p className="font-serif italic text-base md:text-lg opacity-90 mt-4">
        Photographs and poems about light, time and memory.
      </p>
    </>
  );

  if (reduced) {
    return (
      <section className="relative h-[calc(100dvh-5rem)] overflow-hidden bg-[#131210] text-[#ECE8E0]">
        {/*
          CSS background on purpose (see the zoom note in the
          animated hero): no <img> layer in the hero at all, which
          is the variant WKWebView-class browsers paint reliably.
        */}
        <div
          role="img"
          aria-label={hero.alt}
          className="absolute inset-0 z-0"
          style={{ ...heroBackground, backgroundSize: "cover" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 pointer-events-none bg-[linear-gradient(to_top,rgba(0,0,0,0.55)_0%,transparent_55%)]"
        />
        <div className="absolute z-20 left-6 right-6 md:left-16 bottom-16">
          {headline}
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="about-scene relative h-[250vh]">
      {/*
        The pin sticks below the sticky site header (top-20 ≈ header
        height) and is exactly one visible viewport tall, so the
        bottom-anchored headline and SCROLL hint are on screen from
        first load instead of being cut off under the header offset.
      */}
      <div
        ref={pinRef}
        className="about-pin sticky top-20 h-[calc(100dvh-5rem)] overflow-hidden bg-[#131210] text-[#ECE8E0]"
      >
        {/*
          Background-image zoom: the visual is a plain inset-0 div
          (no <img>, no oversized layer, no transform anywhere in
          its chain); scroll progress animates background-size
          160% -> 102% on the cover-correct axis. The previous
          oversized-layer zooms (transform scale, then layout
          width/height) painted solid black in WKWebView-class
          browsers even though the image loaded and decoded fine,
          while desktop Chromium and real Safari painted them.
        */}
        <motion.div
          role="img"
          aria-label={hero.alt}
          className="about-hero-img absolute inset-0 z-0"
          style={{ ...heroBackground, backgroundSize: bgSize }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 pointer-events-none bg-[linear-gradient(to_top,rgba(0,0,0,0.55)_0%,transparent_55%)]"
        />
        <motion.div
          className="about-hero-meta absolute z-20 left-6 right-6 md:left-16 bottom-16"
          style={{ y: metaY }}
        >
          {headline}
        </motion.div>
        <motion.p
          aria-hidden="true"
          className="about-hero-hint absolute z-20 bottom-5 left-6 md:left-16 font-mono text-[9px] tracking-[0.3em] uppercase pointer-events-none"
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
