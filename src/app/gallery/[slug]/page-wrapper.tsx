"use client";

import React from "react";
import PhotoPageErrorBoundary from "@/components/PhotoPageErrorBoundary";

/**
 * Legacy wrapper kept for compatibility. The photo page is now a server
 * component, so this wrapper simply provides the error boundary around
 * whatever it wraps.
 */
export default function PhotoPageWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PhotoPageErrorBoundary>{children}</PhotoPageErrorBoundary>;
}
