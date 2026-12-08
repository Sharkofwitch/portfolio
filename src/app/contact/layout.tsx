import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Jakob Szarkowicz about prints, collaborations, or his photography and poems.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact — Jakob Szarkowicz Photography",
    description:
      "Prints, collaborations, and conversations about photography — get in touch.",
    url: "/contact",
    type: "website",
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
