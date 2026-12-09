"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  AiOutlineHeart,
  AiFillHeart,
  AiOutlineShareAlt,
  AiOutlineClose,
} from "react-icons/ai";
import { useToasts } from "./ToastProvider";

interface PhotoComment {
  id: string;
  userName: string;
  text: string;
  createdAt: string;
}

interface PhotoSocialData {
  likes: number;
  isLiked: boolean;
  comments: PhotoComment[];
}

const EMPTY_DATA: PhotoSocialData = { likes: 0, isLiked: false, comments: [] };

// Helper function to generate a browser fingerprint
async function generateBrowserFingerprint() {
  const components = [
    navigator.userAgent,
    navigator.language,
    new Date().getTimezoneOffset(),
    screen.width,
    screen.height,
    screen.colorDepth,
  ].join("|");

  const encoder = new TextEncoder();
  const data = encoder.encode(components);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Social data for one photo, backed by /api/social. The like state is
 * keyed by a browser fingerprint stored in localStorage, exactly as
 * before the redesign.
 */
function usePhotoSocialData(photoId: string) {
  const [data, setData] = useState<PhotoSocialData>(EMPTY_DATA);

  const fetchPhotoData = useCallback(async () => {
    try {
      const response = await fetch(`/api/social/${photoId}`);
      const json = await response.json();
      setData({
        likes: json.likes ?? 0,
        isLiked: json.isLiked ?? false,
        comments: json.comments ?? [],
      });
    } catch (error) {
      console.error("Error fetching social data:", error);
      setData(EMPTY_DATA);
    }
  }, [photoId]);

  useEffect(() => {
    fetchPhotoData();
  }, [fetchPhotoData]);

  const likePhoto = useCallback(async () => {
    try {
      const uniqueId = await generateBrowserFingerprint();
      const hasLiked = localStorage.getItem(`like-${photoId}`) === uniqueId;
      const method = hasLiked ? "DELETE" : "POST";

      const response = await fetch("/api/social/like", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoId, uniqueId }),
      });

      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.error || "Failed to process like");
      }

      if (method === "POST") {
        localStorage.setItem(`like-${photoId}`, uniqueId);
      } else {
        localStorage.removeItem(`like-${photoId}`);
      }

      setData((prev) => ({
        ...prev,
        likes: json.likes,
        isLiked: method === "POST",
      }));
      return true;
    } catch (error) {
      console.error("Error processing like:", error);
      return false;
    }
  }, [photoId]);

  const addComment = useCallback(
    async (text: string, userName?: string) => {
      try {
        const response = await fetch("/api/social/comment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ photoId, text, userName }),
        });

        const json = await response.json();
        if (!response.ok) {
          throw new Error(json.error || "Failed to add comment");
        }

        setData((prev) => ({
          ...prev,
          comments: [json.comment, ...prev.comments],
        }));
        return true;
      } catch (error) {
        console.error("Error adding comment:", error);
        return false;
      }
    },
    [photoId],
  );

  return { data, likePhoto, addComment };
}

function generateRandomName() {
  const adjectives = [
    "Happy", "Curious", "Creative", "Gentle", "Bright", "Swift", "Kind",
    "Wise", "Misty", "Starlit", "Autumn", "Solar", "Lunar", "Twilight",
    "Forest", "Ocean", "Serene", "Whimsical", "Dreamy", "Mystic",
    "Radiant", "Ethereal", "Tranquil", "Vibrant", "Infinite", "Cosmic",
    "Silent", "Eternal", "Crystal", "Phantom", "Ancient", "Astral",
  ];
  const nouns = [
    "Explorer", "Wanderer", "Artist", "Dreamer", "Traveler", "Observer",
    "Visitor", "Spirit", "Phoenix", "Dragon", "Oracle", "Muse",
    "Guardian", "Sage", "Nomad", "Whisper", "Wave", "Storm", "Shadow",
    "Aurora", "Breeze", "Echo", "Galaxy", "Compass", "Lantern",
    "Chronicle", "Prism", "Scroll", "Quill", "Relic", "Ember",
  ];
  const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  return `${adjective}${noun}`;
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins} minute${diffMins === 1 ? "" : "s"} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
  return date.toLocaleDateString();
}

/* ------------------------------------------------------------------ */
/* Share dialog: plain text platform links + copyable URL              */
/* ------------------------------------------------------------------ */

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  photoId: string;
  photoTitle: string;
}

const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  photoId,
  photoTitle,
}) => {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToasts();

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/gallery/${encodeURIComponent(photoTitle.toLowerCase().replace(/\s+/g, "-"))}-${photoId}`
      : "";

  useEffect(() => {
    if (!isOpen) setCopied(false);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    showToast("Link copied to clipboard!", "success", 2000);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = (platform: string) => {
    let url = "";
    switch (platform) {
      case "twitter":
        url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=Check out this amazing photo: ${encodeURIComponent(photoTitle)}`;
        break;
      case "facebook":
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
        break;
      case "linkedin":
        url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
        break;
      case "email":
        url = `mailto:?subject=Check out this amazing photo&body=${encodeURIComponent(photoTitle)}: ${encodeURIComponent(shareUrl)}`;
        break;
    }
    window.open(url, "_blank");
    showToast(`Shared on ${platform}!`, "info");
  };

  return (
    <div
      className="modal-overlay fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Share this photo"
    >
      <div
        className="bg-surface text-foreground p-7 max-w-md w-full relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-serif text-xl font-bold">Share this photo</h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-1 -m-1 opacity-70 hover:opacity-100 hover:text-accent transition-colors"
          >
            <AiOutlineClose size={20} />
          </button>
        </div>
        <p className="text-sm opacity-60 mb-6">
          Share &quot;{photoTitle || "Photo"}&quot;
        </p>

        <div className="flex flex-wrap gap-x-6 gap-y-3 mb-7 text-[12px] tracking-[0.12em] uppercase">
          {[
            ["twitter", "X"],
            ["facebook", "Facebook"],
            ["linkedin", "LinkedIn"],
            ["email", "Email"],
          ].map(([platform, label]) => (
            <button
              key={platform}
              onClick={() => handleShare(platform)}
              className="border-b border-accent pb-0.5 hover:text-accent transition-colors"
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={shareUrl}
            readOnly
            aria-label="Photo link"
            className="flex-grow min-w-0 px-3 py-2 bg-transparent border border-foreground/25 text-sm outline-none"
          />
          <button
            onClick={copyToClipboard}
            className="px-4 py-2 text-[12px] tracking-[0.12em] uppercase border border-foreground/30 hover:border-accent hover:text-accent transition-colors"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Inline comments: hairline separators, plain typography              */
/* ------------------------------------------------------------------ */

interface CommentSectionProps {
  data: PhotoSocialData;
  addComment: (text: string, userName?: string) => Promise<boolean>;
}

const CommentSection: React.FC<CommentSectionProps> = ({ data, addComment }) => {
  const [comment, setComment] = useState("");
  const [userName, setUserName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showToast } = useToasts();

  useEffect(() => {
    const savedName = localStorage.getItem("lastUserName");
    if (savedName) setUserName(savedName);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setIsSubmitting(true);

    const finalUserName = userName.trim() || generateRandomName();
    localStorage.setItem("lastUserName", finalUserName);
    setUserName(finalUserName);

    setTimeout(async () => {
      await addComment(comment, finalUserName);
      showToast("Comment added successfully!", "success");
      setComment("");
      setIsSubmitting(false);
    }, 300);
  };

  return (
    <div className="max-w-[480px] mx-auto mt-6 text-left">
      {data.comments.length === 0 ? (
        <p className="text-sm opacity-60 text-center py-4">
          No comments yet. Be the first to comment!
        </p>
      ) : (
        <div>
          {data.comments.map((c) => (
            <div key={c.id} className="border-t border-foreground/10 py-4">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-sm font-medium">{c.userName}</span>
                <span
                  className="text-xs opacity-50 shrink-0"
                  title={new Date(c.createdAt).toLocaleString()}
                >
                  {formatDate(c.createdAt)}
                </span>
              </div>
              <p className="text-sm opacity-80 mt-1 leading-relaxed">{c.text}</p>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <input
          type="text"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          placeholder="Your name (optional)"
          aria-label="Your name (optional)"
          disabled={isSubmitting}
          className="w-full bg-transparent border-b border-foreground/25 focus:border-accent outline-none py-2 text-sm placeholder:opacity-50"
        />
        <input
          type="text"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Add a comment..."
          aria-label="Add a comment"
          disabled={isSubmitting}
          className="w-full bg-transparent border-b border-foreground/25 focus:border-accent outline-none py-2 text-sm placeholder:opacity-50"
        />
        <div className="text-right">
          <button
            type="submit"
            disabled={!comment.trim() || isSubmitting}
            className="text-[12px] tracking-[0.14em] uppercase border-b border-accent pb-0.5 hover:text-accent transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Posting..." : "Post"}
          </button>
        </div>
      </form>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Discreet social row: heart + count, Share, comments toggle          */
/* ------------------------------------------------------------------ */

interface SocialActionsProps {
  photoId: string;
  photoTitle: string;
  className?: string;
  size?: number;
}

export const SocialActions: React.FC<SocialActionsProps> = ({
  photoId,
  photoTitle,
  className = "",
  size = 18,
}) => {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const { data, likePhoto, addComment } = usePhotoSocialData(photoId);
  const { showToast } = useToasts();

  const handleLikeClick = () => {
    likePhoto();
    if (!data.isLiked) {
      showToast(`You liked "${photoTitle || "this photo"}"!`, "success", 1500);
    } else {
      showToast(`You unliked "${photoTitle || "this photo"}"`, "info", 1500);
    }
  };

  return (
    <div className={className}>
      <div className="flex items-center justify-center gap-7 text-sm">
        <button
          onClick={handleLikeClick}
          aria-label={data.isLiked ? "Unlike this photo" : "Like this photo"}
          aria-pressed={data.isLiked}
          className={`flex items-center gap-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 ${
            data.isLiked ? "text-[#C25E4E]" : "opacity-80 hover:opacity-100 hover:text-accent"
          }`}
        >
          {data.isLiked ? (
            <AiFillHeart size={size} aria-hidden="true" />
          ) : (
            <AiOutlineHeart size={size} aria-hidden="true" />
          )}
          <span>{data.likes}</span>
        </button>

        <button
          onClick={() => {
            setIsShareModalOpen(true);
            showToast(`Sharing "${photoTitle || "this photo"}"!`, "info", 1500);
          }}
          aria-label="Share this photo"
          className="flex items-center gap-1.5 opacity-80 hover:opacity-100 hover:text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
        >
          <AiOutlineShareAlt size={size} aria-hidden="true" />
          <span>Share</span>
        </button>
      </div>

      <button
        onClick={() => setCommentsOpen((open) => !open)}
        aria-expanded={commentsOpen}
        className="mt-5 text-[12px] opacity-65 underline underline-offset-4 hover:opacity-100 hover:text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
      >
        {commentsOpen
          ? "Hide comments"
          : `Show comments (${data.comments.length})`}
      </button>

      {commentsOpen && <CommentSection data={data} addComment={addComment} />}

      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        photoId={photoId}
        photoTitle={photoTitle}
      />
    </div>
  );
};
