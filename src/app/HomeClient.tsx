"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import type { PhotoMetadata } from "@/lib/photo-types";
import {
  buildPhotoAlt,
  formatPhotoImagePath,
  photoPath,
  photoTitle,
} from "@/lib/site";
import FullscreenPresentation from "@/components/FullscreenPresentation";
import AnimatedImageGrid from "@/components/AnimatedImageGrid";
import AnimatedHeading from "@/components/AnimatedHeading";
import HoverCard from "@/components/HoverCard";

interface HomeClientProps {
  photos: PhotoMetadata[];
}

/**
 * Homepage UI. Photo data is fetched on the server and passed in, so the
 * hero, featured photo, and recent works are present in the initial HTML
 * instead of appearing only after a client-side fetch.
 */
export default function HomeClient({ photos }: HomeClientProps) {
  const featuredPhotos = photos.slice(0, 3);
  const recentPhotos = photos.slice(3, 9);

  // Refs for scroll animations
  const contentRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: contentRef,
    offset: ["start end", "end start"],
  });

  // Parallax effects
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -50]);

  // Prepare slides for FullscreenPresentation
  const heroSlides = featuredPhotos.map((photo) => ({
    imageSrc: formatPhotoImagePath(photo.src),
    alt: buildPhotoAlt(photo),
    title: photoTitle(photo),
    description:
      photo.description ||
      "A photographic journey through moments of stillness and motion",
    ctaText: "Explore Gallery",
    ctaLink: "/gallery",
    alignment: "center" as const,
  }));

  // For AnimatedImageGrid
  const gridImages = recentPhotos.map((photo) => ({
    src: formatPhotoImagePath(photo.src),
    alt: buildPhotoAlt(photo),
    caption: `${photoTitle(photo)} · ${new Date(
      photo.createdAt,
    ).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
    })}`,
    href: photoPath(photo),
    aspectRatio: "3/4",
  }));

  return (
    <main className="min-h-screen" ref={contentRef}>
      {/* Hero Section with Fullscreen Presentation */}
      <section className="relative h-screen">
        {heroSlides.length > 0 ? (
          <FullscreenPresentation
            slides={heroSlides}
            autoplayInterval={7000}
            showControls={true}
            animationType="zoom"
          />
        ) : (
          <div className="absolute inset-0 bg-black flex items-center justify-center">
            <p className="text-white/60 font-light">Modern Nostalgia</p>
          </div>
        )}

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-10 left-0 right-0 flex justify-center"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        >
          <div className="w-9 h-14 border-2 border-white/30 rounded-full flex justify-center pt-2">
            <motion.div
              className="w-1 h-2 bg-white rounded-full"
              animate={{ y: [0, 6, 0] }}
              transition={{
                repeat: Infinity,
                duration: 2,
                ease: "easeInOut",
                delay: 0.2,
              }}
            />
          </div>
        </motion.div>
      </section>

      {/* Introduction Section */}
      <section className="py-24 md:py-32 bg-gradient-to-b from-black/90 to-black">
        <motion.div
          className="max-w-6xl mx-auto px-6"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8 }}
        >
          <div className="flex flex-col md:flex-row md:items-center gap-16">
            <motion.div className="md:w-1/2 space-y-6" style={{ y: y1 }}>
              <span className="inline-block font-mono text-xs px-3 py-1 rounded-full bg-white/10 text-white/60 mb-4">
                ABOUT THE GALLERY
              </span>
              <AnimatedHeading className="text-4xl md:text-5xl lg:text-6xl font-serif text-white leading-tight">
                Exploring Visual Stories Through Time
              </AnimatedHeading>
              <p className="text-white/70 text-lg leading-relaxed backdrop-blur-sm bg-white/5 p-6 rounded-2xl border border-white/10">
                From iPhone captures to analog film, this gallery represents a
                journey through different mediums, each bringing its own
                character and soul to the moments preserved.
              </p>
              <div className="pt-6">
                <Link
                  href="/about"
                  className="apple-button inline-flex items-center group"
                >
                  <span>Learn More</span>
                  <svg
                    className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />
                  </svg>
                </Link>
              </div>
            </motion.div>

            <motion.div className="md:w-1/2" style={{ y: y2 }}>
              <div className="relative h-[600px] rounded-2xl overflow-hidden shadow-apple-dark">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                {featuredPhotos[0] && (
                  <Image
                    src={formatPhotoImagePath(featuredPhotos[0].src)}
                    alt={buildPhotoAlt(featuredPhotos[0])}
                    fill
                    className="object-cover"
                    onError={() =>
                      console.error(
                        "Error loading featured image:",
                        featuredPhotos[0].src,
                      )
                    }
                  />
                )}
                <div className="absolute bottom-6 left-6 right-6 z-20">
                  <span className="inline-block text-xs font-mono text-white/60 mb-2">
                    FEATURED
                  </span>
                  <h3 className="text-2xl font-serif text-white mb-2">
                    {featuredPhotos[0]
                      ? photoTitle(featuredPhotos[0])
                      : "Modern Nostalgia"}
                  </h3>
                  <p className="text-white/70">
                    {featuredPhotos[0]?.description ||
                      "Capturing stillness in motion with modern tools and classic techniques"}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Recent Works Section */}
      <section className="py-24 md:py-32 bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: 0.2 }}
            className="mb-16 text-center"
          >
            <span className="font-mono text-xs text-white/50 uppercase tracking-wider mb-4 block">
              Portfolio
            </span>
            <AnimatedHeading
              className="text-4xl md:text-5xl font-serif text-white mb-6"
              glowColor="rgba(200, 200, 255, 0.2)"
            >
              Recent Works
            </AnimatedHeading>
            <HoverCard className="inline-block max-w-2xl">
              <p className="text-white/70">
                A collection of moments frozen in time, showcasing a blend of
                digital precision and analog character.
              </p>
            </HoverCard>
          </motion.div>

          <AnimatedImageGrid
            images={gridImages}
            columns={3}
            hoverEffect="zoom"
            rounded="xl"
            enableParallax={true}
            className="mb-16"
          />

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.8 }}
            className="text-center"
          >
            <Link
              href="/gallery"
              className="apple-button-secondary group inline-flex items-center"
            >
              <span>View Full Gallery</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 ml-2 transform group-hover:translate-x-1 transition-transform"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </svg>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-32 md:py-40 bg-gradient-to-b from-gray-900 to-black relative overflow-hidden">
        <div className="absolute inset-0">
          {featuredPhotos[1] && (
            <Image
              src={formatPhotoImagePath(featuredPhotos[1].src)}
              alt=""
              aria-hidden="true"
              fill
              className="object-cover opacity-20"
              priority
            />
          )}
          <motion.div
            className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent backdrop-blur-sm"
            initial={{ backdropFilter: "blur(0px)" }}
            whileInView={{ backdropFilter: "blur(10px)" }}
            transition={{ duration: 1 }}
          />
        </div>

        <motion.div
          className="max-w-4xl mx-auto px-6 relative z-10 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8 }}
        >
          <motion.span
            className="inline-block font-mono text-xs text-white/50 uppercase tracking-wider mb-4 px-4 py-2 rounded-full border border-white/10 backdrop-blur-md"
            whileHover={{
              scale: 1.05,
              backgroundColor: "rgba(255, 255, 255, 0.1)",
            }}
          >
            Get in Touch
          </motion.span>

          <AnimatedHeading className="text-4xl md:text-5xl lg:text-6xl font-serif text-white mb-8 leading-tight">
            Interested in Collaborations or Prints?
          </AnimatedHeading>

          <HoverCard className="mb-12 backdrop-blur-md">
            <p className="text-white/70 text-lg max-w-2xl mx-auto">
              Whether you&apos;re interested in discussing a potential project,
              purchasing prints, or simply sharing your thoughts about
              photography, I&apos;d love to hear from you.
            </p>
          </HoverCard>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/contact"
              className="apple-button text-base py-3 px-8 inline-flex items-center gap-2 group"
            >
              <span>Contact Me</span>
              <motion.svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                initial={{ x: 0 }}
                animate={{ x: [0, 5, 0] }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </motion.svg>
            </Link>
          </motion.div>
        </motion.div>
      </section>
    </main>
  );
}
