"use client";

import React from "react";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SocialActions } from "@/components/SocialInteractions";
import type { PhotoMetadata } from "@/lib/photo-types";
import { usePhotoViewStats } from "@/lib/photo-view-stats";
import { buildPhotoAlt, photoTitle } from "@/lib/site";
import ZoomImage from "@/components/ZoomImage";

interface PhotoDetailClientProps {
  photo: PhotoMetadata;
}

/**
 * Interactive photo detail view. The photo data is fetched on the server
 * and passed in as a prop, so the title, poem, metadata, and image are
 * part of the initial server-rendered HTML; this component only adds
 * client behaviour (zoom, social actions, view recording).
 */
export default function PhotoDetailClient({ photo }: PhotoDetailClientProps) {
  const { recordView } = usePhotoViewStats();
  const viewRecorded = React.useRef(false);

  React.useEffect(() => {
    if (!viewRecorded.current) {
      viewRecorded.current = true;
      const timer = setTimeout(() => {
        try {
          const referrer =
            typeof document !== "undefined"
              ? document.referrer || "direct"
              : "direct";
          recordView(photo.id, referrer);
        } catch (err) {
          console.error("Error recording view:", err);
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [photo.id, recordView]);

  const title = photoTitle(photo);

  return (
    <>
      <Header />
      <main className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-5xl mx-auto"
        >
          <h1 className="text-3xl font-bold mb-4">{title}</h1>

          <div className="mb-6 rounded-lg overflow-hidden shadow-lg">
            <ZoomImage
              src={photo.src}
              alt={buildPhotoAlt(photo)}
              width={photo.width}
              height={photo.height}
            />
          </div>

          <div className="flex flex-col md:flex-row gap-6 md:items-start">
            <div className="flex-1">
              {photo.description && (
                <p className="text-lg mb-4 whitespace-pre-line">
                  {photo.description}
                </p>
              )}

              <div className="space-y-2 mb-6">
                {photo.year && (
                  <p>
                    <span className="font-semibold">Year:</span> {photo.year}
                  </p>
                )}
                {photo.location && (
                  <p>
                    <span className="font-semibold">Location:</span>{" "}
                    {photo.location}
                  </p>
                )}
                {photo.camera && (
                  <p>
                    <span className="font-semibold">Camera:</span>{" "}
                    {photo.camera}
                  </p>
                )}
              </div>
            </div>

            <div className="md:w-64">
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                <h3 className="text-lg font-medium mb-3">Share & Interact</h3>
                <SocialActions photoId={photo.id} photoTitle={title} />
              </div>
            </div>
          </div>
        </motion.div>
      </main>
      <Footer />
    </>
  );
}
