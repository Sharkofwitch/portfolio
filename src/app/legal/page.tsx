import type { Metadata } from "next";
import AddressReveal from "./AddressReveal";

export const metadata: Metadata = {
  title: "Imprint & Privacy",
  description:
    "Imprint, copyright and privacy information for szark.org, the photography and poetry portfolio of Jakob Szarkowicz.",
};

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-[11px] tracking-[0.24em] uppercase opacity-60 mt-16 first:mt-0">
      {children}
    </h2>
  );
}

function Para({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-serif text-[16px] leading-[1.85] mt-4 opacity-90">
      {children}
    </p>
  );
}

/**
 * Combined imprint & privacy page in the site's quiet system:
 * centered headline, brass rule, then a single left-aligned text
 * column with small-caps section labels and serif prose.
 */
export default function LegalPage() {
  return (
    <div className="animate-fade-in px-6 pt-16 md:pt-20">
      <div className="text-center">
        <p className="text-[11px] tracking-[0.24em] uppercase opacity-60">
          Legal
        </p>
        <h1 className="font-serif text-4xl md:text-5xl font-bold mt-4">
          Imprint &amp; Privacy
        </h1>
        <div
          aria-hidden="true"
          className="w-6 h-[2px] bg-accent rounded-full mx-auto mt-6"
        />
      </div>

      <div className="max-w-xl mx-auto mt-14 md:mt-16">
        <SectionLabel>Imprint</SectionLabel>
        <Para>
          Jakob Szarkowicz
          <br />
          Photography &amp; Poetry — szark.org
        </Para>
        <div className="mt-4">
          <AddressReveal />
        </div>
        <Para>
          Email:{" "}
          <a
            href="mailto:contact@szark.org"
            className="border-b border-accent hover:text-accent transition-colors"
          >
            contact@szark.org
          </a>
        </Para>
        <Para>
          Responsible for the content of this website: Jakob
          Szarkowicz, reachable at the email address above.
        </Para>

        <SectionLabel>Copyright</SectionLabel>
        <Para>
          All photographs, poems and texts on this website are ©
          Jakob Szarkowicz. They may not be copied, reproduced or
          used in any form without prior written permission. If you
          are interested in prints, licensing or a collaboration,
          please get in touch — I am happy to hear from you.
        </Para>

        <SectionLabel>Privacy — the short version</SectionLabel>
        <Para>
          This is a personal portfolio, not a shop or a platform.
          There are no advertisements, no tracking cookies and no
          third-party embeds. The only data processed is what the
          site needs to work: messages you send, comments and likes
          you leave, and anonymous, aggregated visit statistics.
        </Para>

        <SectionLabel>Hosting</SectionLabel>
        <Para>
          This website is hosted by Vercel Inc. When you visit, the
          hosting provider processes technical access data (such as
          IP address, browser type and time of access) in server
          logs to deliver the site securely and reliably. This data
          is not used to identify individual visitors.
        </Para>

        <SectionLabel>Visit statistics</SectionLabel>
        <Para>
          I use Vercel Analytics to understand, in aggregate, which
          photographs people look at. It works without cookies and
          does not build profiles of individual visitors. Photo
          pages also keep a simple view counter, including the
          referring page, so I can see which photographs resonate.
        </Para>

        <SectionLabel>Contact form</SectionLabel>
        <Para>
          If you write to me through the contact form, the name,
          email address, subject and message you enter are sent to
          my mailbox and used only to read and answer your message.
          They are not passed on to anyone else and are deleted
          once our conversation is finished, unless legal retention
          duties apply.
        </Para>

        <SectionLabel>Comments &amp; likes</SectionLabel>
        <Para>
          Comments you post are stored in this site&apos;s database
          together with the name you provide, and are shown under
          the photograph. Likes are stored with a hashed browser
          fingerprint so that each visitor can like a photograph
          once; the hash cannot be used to identify you. If you
          would like a comment or like removed, just write to me.
        </Para>

        <SectionLabel>Local storage</SectionLabel>
        <Para>
          The light/dark toggle stores your choice in your
          browser&apos;s local storage so the site remembers it on
          your next visit. Nothing is sent to a server, and you can
          clear it at any time in your browser settings.
        </Para>

        <SectionLabel>Your rights</SectionLabel>
        <Para>
          You have the right to ask what data about you is stored,
          to have it corrected or deleted, and to object to its
          processing. A short email to{" "}
          <a
            href="mailto:contact@szark.org"
            className="border-b border-accent hover:text-accent transition-colors"
          >
            contact@szark.org
          </a>{" "}
          is enough — I will take care of it personally.
        </Para>

        <SectionLabel>Changes</SectionLabel>
        <Para>
          If the way this site handles data ever changes, this page
          will be updated to say so. Last updated: December 2026.
        </Para>
      </div>
    </div>
  );
}
