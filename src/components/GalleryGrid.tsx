"use client";

import { motion, type Variants } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import type { PhotoMetadata } from "@/lib/photo-types";
import {
  buildPhotoAlt,
  formatPhotoImagePath,
  photoPath,
  photoTitle,
} from "@/lib/site";

interface GalleryGridProps {
  photos: PhotoMetadata[];
}

export default function GalleryGrid({ photos }: GalleryGridProps) {
  // Container variants for staggered animations
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.1,
      },
    },
  };

  // Item variants for staggered animations
  const itemVariants: Variants = {
    hidden: {
      opacity: 0,
      y: 30,
      rotateX: 5,
      scale: 0.95,
    },
    show: {
      opacity: 1,
      y: 0,
      rotateX: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 25,
        mass: 0.5,
      },
    },
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 px-4 sm:px-6 md:px-8"
        variants={containerVariants}
        initial="hidden"
        animate="show"
        style={{
          perspective: "1000px",
          perspectiveOrigin: "center",
        }}
      >
        {photos.map((photo) => (
          <PhotoCard key={photo.id} photo={photo} variants={itemVariants} />
        ))}
      </motion.div>

      {photos.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">No photos found.</p>
        </div>
      )}
    </div>
  );
}

interface PhotoCardProps {
  photo: PhotoMetadata;
  variants?: Variants;
}

const PhotoCard: React.FC<PhotoCardProps> = ({ photo, variants }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const title = photoTitle(photo);
  const captionMeta = [photo.year?.trim(), photo.location?.trim()]
    .filter(Boolean)
    .join(" · ");

  return (
    <motion.article
      variants={variants}
      className="relative rounded-2xl overflow-hidden aspect-square shadow-lg hover:shadow-2xl transition-all duration-500"
      style={{
        background: "rgba(255, 255, 255, 0.1)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{
        scale: 1.03,
        transition: { type: "spring", stiffness: 300, damping: 20 },
      }}
      whileTap={{ scale: 0.97 }}
    >
      <div className="relative w-full h-full">
        {/* Image placeholder before loading */}
        {!imageLoaded && (
          <div className="absolute inset-0 bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
            <svg
              className="w-10 h-10 text-gray-400 dark:text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        )}

        <Image
          src={formatPhotoImagePath(photo.src)}
          alt={buildPhotoAlt(photo)}
          fill
          loading="lazy"
          className={`object-cover transition-opacity duration-300 ${
            imageLoaded ? "opacity-100" : "opacity-0"
          }`}
          onLoadingComplete={() => setImageLoaded(true)}
          sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />

        {/* Always-visible caption: touch and keyboard visitors should not
            need hover to learn what a thumbnail is. */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-5 pb-4 pt-10 text-white pointer-events-none">
          <h3
            className="text-lg font-medium tracking-tight truncate"
            style={{
              fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
            }}
          >
            {title}
          </h3>
          {captionMeta && (
            <p className="text-xs text-white/75 mt-0.5">{captionMeta}</p>
          )}
        </div>

        {/* Hover/focus enhancement with the poem excerpt and call to action */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col justify-between p-6 text-white pointer-events-none"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 20 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <div>
            {photo.description && (
              <p
                className="text-sm leading-relaxed line-clamp-3 text-white/90"
                style={{
                  fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
                }}
              >
                {photo.description}
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <span className="bg-white/15 backdrop-blur-md text-white py-2.5 px-4 rounded-full transition-all duration-300 text-sm font-medium tracking-wide border border-white/10 shadow-lg">
              View Photo
            </span>
          </div>
        </motion.div>

        {/* Real link covering the card: crawlable, keyboard-focusable,
            and usable without hover or JavaScript router state. */}
        <Link
          href={photoPath(photo)}
          aria-label={`View photo: ${title}`}
          className="absolute inset-0 z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-2xl"
          onFocus={() => setIsHovered(true)}
          onBlur={() => setIsHovered(false)}
        />
      </div>
    </motion.article>
  );
};
