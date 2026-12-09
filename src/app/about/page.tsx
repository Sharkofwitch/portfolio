import Image from "next/image";

const TIMELINE = [
  {
    label: "2024: iPhone 16 Pro",
    desc: "Learned composition and mobile workflows.",
  },
  {
    label: "1970: Yashica FX1",
    desc: "Explored film and manual exposure.",
  },
  {
    label: "2014: Leica T (Typ 701)",
    desc: "Primary digital camera — refined color and workflow.",
  },
];

/**
 * About page in the redesign's quiet system: centered serif headline,
 * brass rule, portrait with a caption below it, plain text column,
 * and the equipment timeline as simple lines — no cards or chips.
 */
export default function AboutPage() {
  const years = Math.max(1, new Date().getFullYear() - 2023);

  return (
    <div className="animate-fade-in px-6 pt-16 md:pt-20">
      <div className="text-center">
        <p className="text-[11px] tracking-[0.24em] uppercase opacity-60">
          Photography Portfolio
        </p>
        <h1 className="font-serif text-4xl md:text-5xl font-bold mt-4">
          Capturing Modern Nostalgia
        </h1>
        <div
          aria-hidden="true"
          className="w-6 h-[2px] bg-accent rounded-full mx-auto mt-6"
        />
      </div>

      <div className="max-w-4xl mx-auto mt-14 md:mt-16 grid md:grid-cols-2 gap-12 md:gap-16 items-start">
        <figure>
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-foreground/5">
            <Image
              src="/api/photos/profile.jpg"
              alt="Jakob Szarkowicz portrait with Leica T"
              fill
              loading="lazy"
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
              quality={80}
            />
          </div>
          <figcaption className="text-center text-[11px] tracking-[0.08em] opacity-60 mt-4">
            Jakob Szarkowicz with the Leica T (Typ 701)
          </figcaption>
        </figure>

        <div>
          <p className="text-[11px] tracking-[0.24em] uppercase opacity-60">
            Est. 2024
          </p>

          <div className="mt-6 space-y-6 text-[15px] leading-[1.8] opacity-85">
            <p>
              My journey in photography began in October 2024, exploring the
              world through the lens of my iPhone 16 Pro. This modern tool
              became my gateway into the art of visual storytelling, teaching
              me the fundamentals of composition and light.
            </p>
            <p>
              In January 2025, I took a step into analog photography with my
              Yashica FX1. The mechanical process of film photography has
              given me a deeper appreciation for each frame and the
              thoughtfulness required in capturing moments.
            </p>
            <p>
              As I continue to evolve as a photographer, I&apos;m excited
              about my newest transition to the Leica T (Typ 701), which is
              now my primary camera. This fusion of digital precision and
              classic aesthetic represents my approach to photography—
              bridging contemporary technology with timeless technique.
            </p>
          </div>

          <p className="mt-8 text-sm opacity-70">
            1,248 photos · {years}+ years
          </p>
          <p className="mt-2 text-[11px] tracking-[0.18em] uppercase opacity-60">
            Composition · Film · Portraits · Street
          </p>

          <h2 className="font-serif text-xl font-bold mt-12">
            Equipment &amp; Timeline
          </h2>
          <ul className="mt-5 space-y-5">
            {TIMELINE.map((item) => (
              <li key={item.label}>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-sm opacity-70 mt-0.5">{item.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
