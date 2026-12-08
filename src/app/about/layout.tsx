import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Jakob Szarkowicz and his photography journey from iPhone captures to analog film and the Leica T — modern nostalgia, told in photographs and poems.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About — Jakob Szarkowicz Photography",
    description:
      "The journey behind the photographs: iPhone, analog film, and the Leica T, paired with poems.",
    url: "/about",
    type: "website",
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
