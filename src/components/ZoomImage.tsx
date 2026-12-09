"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { formatPhotoImagePath } from "@/lib/site";

interface ZoomImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

/**
 * Click-to-zoom photograph: square corners, no shadow, and a quiet
 * text hint instead of a pill badge. Served through next/image so
 * the browser gets a right-sized variant instead of the full
 * original file; the zoom transform lives on the wrapper.
 */
const ZoomImage: React.FC<ZoomImageProps> = ({ src, alt, width, height }) => {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isZoomed, setIsZoomed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleZoomToggle = () => {
    if (isZoomed) {
      setScale(1);
      setPosition({ x: 0, y: 0 });
      setIsZoomed(false);
    } else {
      setScale(2);
      setIsZoomed(true);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isZoomed || !containerRef.current) return;

    const { left, top, width, height } =
      containerRef.current.getBoundingClientRect();

    const relativeX = (e.clientX - left) / width;
    const relativeY = (e.clientY - top) / height;

    const x = width * (scale - 1) * 0.5 - relativeX * width * (scale - 1);
    const y = height * (scale - 1) * 0.5 - relativeY * height * (scale - 1);

    setPosition({ x, y });
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden w-full bg-foreground/5 ${
        isZoomed ? "cursor-zoom-out" : "cursor-zoom-in"
      }`}
      onClick={handleZoomToggle}
      onMouseMove={handleMouseMove}
      role="button"
      tabIndex={0}
      aria-label={isZoomed ? "Zoom out" : "Zoom in"}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleZoomToggle();
        }
      }}
    >
      <motion.div
        animate={{
          scale,
          x: position.x,
          y: position.y,
        }}
        transition={{ type: "tween", ease: "easeOut", duration: 0.2 }}
      >
        <Image
          src={formatPhotoImagePath(src)}
          alt={alt}
          width={width || 1600}
          height={height || 1067}
          priority
          sizes="(max-width: 760px) 100vw, 720px"
          className="w-full h-auto block"
          draggable={false}
        />
      </motion.div>

      <div
        aria-hidden="true"
        className="absolute bottom-3 right-3 bg-black/55 text-white text-[11px] tracking-wide px-2.5 py-1 pointer-events-none"
      >
        {isZoomed ? "Click to zoom out" : "Click to zoom in"}
      </div>
    </div>
  );
};

export default ZoomImage;
