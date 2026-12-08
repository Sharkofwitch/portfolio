"use client";

import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import { formatPhotoImagePath } from "@/lib/site";

interface ZoomImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

const ZoomImage: React.FC<ZoomImageProps> = ({ src, alt, width, height }) => {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isZoomed, setIsZoomed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleZoomToggle = () => {
    if (isZoomed) {
      // Reset zoom
      setScale(1);
      setPosition({ x: 0, y: 0 });
      setIsZoomed(false);
    } else {
      // Zoom in
      setScale(2);
      setIsZoomed(true);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isZoomed || !containerRef.current) return;

    const { left, top, width, height } =
      containerRef.current.getBoundingClientRect();

    // Calculate relative position in the image (0 to 1)
    const relativeX = (e.clientX - left) / width;
    const relativeY = (e.clientY - top) / height;

    // Calculate how much we need to move the image to keep the mouse position at the same spot
    const x = width * (scale - 1) * 0.5 - relativeX * width * (scale - 1);
    const y = height * (scale - 1) * 0.5 - relativeY * height * (scale - 1);

    setPosition({ x, y });
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden w-full h-full cursor-${isZoomed ? "zoom-out" : "zoom-in"}`}
      onClick={handleZoomToggle}
      onMouseMove={handleMouseMove}
    >
      <motion.img
        src={formatPhotoImagePath(src)}
        alt={alt}
        width={width}
        height={height}
        loading="eager"
        decoding="async"
        className="w-full h-full object-cover"
        animate={{
          scale,
          x: position.x,
          y: position.y,
        }}
        transition={{ type: "tween", ease: "easeOut", duration: 0.2 }}
        draggable={false}
        onError={(e) => {
          // Fallback to placeholder if image fails to load
          const target = e.target as HTMLImageElement;
          console.log(`Image failed to load: ${target.src}`);
          target.src = "/placeholder-image.svg";
        }}
      />

      {/* Zoom indicator */}
      <div className="absolute bottom-4 right-4 bg-black/70 text-white px-3 py-1 rounded-full text-xs">
        {isZoomed ? "Click to zoom out" : "Click to zoom in"}
      </div>
    </div>
  );
};

export default ZoomImage;
