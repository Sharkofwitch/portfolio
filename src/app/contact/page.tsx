"use client";

import { useState } from "react";

/**
 * Contact page in the redesign's quiet system: centered serif
 * headline, brass rule, and a plain underline-style form. Submission
 * behaviour (POST /api/contact) is unchanged.
 */
export default function ContactPage() {
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formState),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      setIsSubmitting(false);
      setIsSubmitted(true);
    } catch (err) {
      console.error("Error submitting form:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
      setIsSubmitting(false);
    }
  };

  const inputClassName =
    "w-full bg-transparent border-b border-foreground/25 focus:border-accent outline-none py-2.5 text-[15px] transition-colors";
  const labelClassName =
    "block text-[11px] tracking-[0.18em] uppercase opacity-60";

  return (
    <div className="animate-fade-in px-6 pt-16 md:pt-20">
      <div className="text-center">
        <p className="text-[11px] tracking-[0.24em] uppercase opacity-60">
          Get in touch
        </p>
        <h1 className="font-serif text-4xl md:text-5xl font-bold mt-4">
          Let&apos;s Connect
        </h1>
        <div
          aria-hidden="true"
          className="w-6 h-[2px] bg-accent rounded-full mx-auto mt-6"
        />
        <p className="mt-6 text-[15px] leading-relaxed opacity-75 max-w-xl mx-auto">
          Whether you&apos;re interested in prints, collaborations, or just
          want to share your thoughts about photography, I&apos;d love to
          hear from you.
        </p>
      </div>

      <div className="max-w-xl mx-auto mt-12">
        {!isSubmitted ? (
          <form onSubmit={handleSubmit} className="space-y-8 text-left">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label htmlFor="name" className={labelClassName}>
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formState.name}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, name: e.target.value }))
                  }
                  required
                  className={inputClassName}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className={labelClassName}>
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formState.email}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, email: e.target.value }))
                  }
                  required
                  className={inputClassName}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="subject" className={labelClassName}>
                Subject
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formState.subject}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    subject: e.target.value,
                  }))
                }
                required
                className={inputClassName}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="message" className={labelClassName}>
                Message
              </label>
              <textarea
                id="message"
                name="message"
                value={formState.message}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    message: e.target.value,
                  }))
                }
                required
                rows={5}
                className={`${inputClassName} resize-none`}
              ></textarea>
            </div>

            {error && (
              <p className="text-sm text-red-600 dark:text-red-400 text-center">
                {error}
              </p>
            )}

            <div className="text-center pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-8 py-3 text-[12px] tracking-[0.16em] uppercase border border-foreground/40 hover:border-accent hover:text-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
              >
                {isSubmitting && (
                  <svg
                    className="animate-spin h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8z"
                    ></path>
                  </svg>
                )}
                {isSubmitting ? "Sending..." : "Send message"}
              </button>
            </div>
          </form>
        ) : (
          <div className="text-center py-10">
            <h2 className="font-serif text-2xl font-bold mb-3">
              Message Sent!
            </h2>
            <p className="opacity-75 mb-6">
              Thank you for reaching out. I&apos;ll get back to you as soon
              as possible.
            </p>
            <button
              onClick={() => {
                setFormState({
                  name: "",
                  email: "",
                  subject: "",
                  message: "",
                });
                setIsSubmitted(false);
              }}
              className="text-sm underline underline-offset-4 hover:text-accent transition-colors"
            >
              Send another message
            </button>
          </div>
        )}

        <div className="mt-14 text-center">
          <div className="flex items-center justify-center gap-4 text-[11px] tracking-[0.2em] uppercase opacity-60">
            <span aria-hidden="true" className="w-8 h-px bg-foreground/30" />
            <span>Alternatively</span>
            <span aria-hidden="true" className="w-8 h-px bg-foreground/30" />
          </div>
          <a
            href="mailto:contact@szark.org"
            className="inline-block mt-4 text-[15px] border-b border-accent pb-0.5 hover:text-accent transition-colors"
          >
            contact@szark.org
          </a>
        </div>
      </div>
    </div>
  );
}
