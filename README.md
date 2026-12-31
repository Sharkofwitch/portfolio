<picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/hero-v2-dark.svg"><img src="assets/readme/hero-v2-light.svg" width="100%" alt="szark.org — photography and poetry by Jakob Szarkowicz"></picture>

<p align="center"><sub><a href="https://szark.org">SZARK.ORG</a> &nbsp;·&nbsp; <a href="#01--features">FEATURES</a> &nbsp;·&nbsp; <a href="#03--getting-started">GETTING STARTED</a> &nbsp;·&nbsp; <a href="mailto:contact@szark.org">CONTACT@SZARK.ORG</a></sub></p>

The code behind [szark.org](https://szark.org), Jakob Szarkowicz's photography
portfolio: photographs paired with poems, presented in a quiet, gallery-like
layout with light and dark modes.

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/divider-v2-dark.svg"><img src="assets/readme/divider-v2-light.svg" width="100%" alt=""></picture>

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/header-features-v2-dark.svg"><img src="assets/readme/header-features-v2-light.svg" width="100%" alt="01 — Features"></picture>

## 01 · Features

|             |                                                                                                                                                           |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Gallery** | Photo gallery with filtering and lightbox viewing                                                                                                         |
| **Poems**   | Poems alongside the photographs                                                                                                                           |
| **Motion**  | Responsive design with smooth, scroll-linked motion                                                                                                       |
| **Modes**   | Light and dark mode                                                                                                                                       |
| **Admin**   | Admin panel for managing photos (NextAuth.js)                                                                                                             |
| **Storage** | Web-sized Immich previews served through a read-only proxy, with optional Nextcloud fallback (see [PORTFOLIO_IMAGE_SYSTEM.md](PORTFOLIO_IMAGE_SYSTEM.md)) |
| **Social**  | Social features such as likes and comments (see [SOCIAL_FEATURES.md](SOCIAL_FEATURES.md))                                                                 |
| **SEO**     | SEO metadata and optimised image loading                                                                                                                  |

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/header-tech-stack-v2-dark.svg"><img src="assets/readme/header-tech-stack-v2-light.svg" width="100%" alt="02 — Tech stack"></picture>

## 02 · Tech stack

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/chips-v2-dark.svg"><img src="assets/readme/chips-v2-light.svg" width="100%" alt="Stack: Next.js, TypeScript, Tailwind CSS, Framer Motion, PostgreSQL, Prisma, NextAuth.js, Nextcloud, Vercel"></picture>

- [Next.js](https://nextjs.org/) (App Router) and TypeScript
- [Tailwind CSS](https://tailwindcss.com/) and Framer Motion
- PostgreSQL with [Prisma](https://www.prisma.io/)
- NextAuth.js for admin authentication
- Immich previews via a read-only photo proxy, with optional Nextcloud fallback
- Deployed on [Vercel](https://vercel.com)

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/header-getting-started-v2-dark.svg"><img src="assets/readme/header-getting-started-v2-light.svg" width="100%" alt="03 — Getting started"></picture>

## 03 · Getting started

Prerequisites: Node.js 18+ and a PostgreSQL database.

```bash
git clone https://github.com/Sharkofwitch/portfolio.git
cd portfolio
npm install
cp .env.example .env.local   # fill in database, auth and Nextcloud values
npx prisma migrate dev
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/header-structure-deployment-v2-dark.svg"><img src="assets/readme/header-structure-deployment-v2-light.svg" width="100%" alt="04 — Structure and deployment"></picture>

## 04 · Structure & deployment

```text
src/
├── app/         # pages and API routes
├── components/  # UI components
├── lib/         # utilities and business logic
└── data/        # static data and configuration
prisma/          # database schema and migrations
scripts/         # maintenance and sync scripts
```

The site is deployed on Vercel; see [VERCEL_DEPLOYMENT.md](VERCEL_DEPLOYMENT.md)
for environment variables and troubleshooting.

**Contact** — [contact@szark.org](mailto:contact@szark.org)

**License** — MIT, see [LICENSE](LICENSE).

<picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/footer-v2-dark.svg"><img src="assets/readme/footer-v2-light.svg" width="100%" alt="szark.org — photography and poetry"></picture>
