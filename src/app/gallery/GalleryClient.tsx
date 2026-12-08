"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import GalleryGrid from "@/components/GalleryGrid";
import type { PhotoMetadata } from "@/lib/photo-types";
import { buildPhotoAlt, formatPhotoImagePath } from "@/lib/site";
import Image from "next/image";

interface GalleryClientProps {
  photos: PhotoMetadata[];
}

/**
 * Gallery UI. Photo data arrives from the server component as a prop, so
 * the grid, captions, and links are present in the initial HTML instead
 * of appearing only after a client-side fetch.
 */
export default function GalleryClient({ photos }: GalleryClientProps) {
  const headerRef = useRef<HTMLDivElement>(null);

  // Parallax scrolling effect
  const { scrollY } = useScroll();
  const headerY = useTransform(scrollY, [0, 400], [0, 200]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);
  const scale = useTransform(scrollY, [0, 300], [1, 1.1]);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero header with parallax effect */}
      <div ref={headerRef} className="relative h-[50vh] overflow-hidden">
        {photos.length > 0 && (
          <motion.div
            className="absolute inset-0 w-full h-full"
            style={{
              y: headerY,
              scale,
            }}
          >
            {photos[0]?.src ? (
              <Image
                src={formatPhotoImagePath(photos[0].src)}
                alt={buildPhotoAlt(photos[0])}
                fill
                className="object-cover"
                priority
                onError={() => {
                  console.error("Failed to load header image:", photos[0].src);
                }}
              />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/80" />
          </motion.div>
        )}

        <motion.div
          className="absolute inset-0 flex items-center justify-center text-center z-10"
          style={{ opacity }}
        >
          <div className="max-w-4xl px-4">
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-6xl font-bold mb-6 text-white font-serif"
            >
              Through Time&apos;s Lens
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-lg md:text-xl text-gray-200 mb-8 max-w-2xl mx-auto"
            >
              A journey through decades of photography, from film to digital,
              capturing moments that whisper stories of yesteryear
            </motion.p>
          </div>
        </motion.div>
      </div>

      {/* Floating info bar - Apple style */}
      <div className="sticky top-4 z-20 mx-auto max-w-4xl px-4 -mt-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="backdrop-blur-xl bg-black/70 rounded-xl px-6 py-4 flex items-center justify-between shadow-xl border border-white/10"
        >
          <div>
            <h2 className="text-lg font-medium text-white">Photo Collection</h2>
            <p className="text-sm text-gray-400">{photos.length} images</p>
          </div>
        </motion.div>
      </div>

      {/* Gallery content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="max-w-7xl mx-auto px-4 py-12"
      >
        {photos.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
            <div className="p-6 backdrop-blur-xl bg-black/70 rounded-2xl border border-white/10">
              <p className="text-gray-300">No photos found in the gallery.</p>
            </div>
          </div>
        ) : (
          <GalleryGrid photos={photos} />
        )}
      </motion.div>
    </div>
  );
}
