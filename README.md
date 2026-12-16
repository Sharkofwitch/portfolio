# portfolio — szark.org

The code behind [szark.org](https://szark.org), Jakob Szarkowicz's photography
portfolio: photographs paired with poems, presented in a quiet, gallery-like
layout with light and dark modes.

## Features

- Photo gallery with filtering and lightbox viewing
- Poems alongside the photographs
- Responsive design with smooth, scroll-linked motion
- Light and dark mode
- Admin panel for managing photos (NextAuth.js)
- Photo storage via Nextcloud, served through an API route with
  multi-strategy path resolution (see [PORTFOLIO_IMAGE_SYSTEM.md](PORTFOLIO_IMAGE_SYSTEM.md))
- Social features such as likes and comments (see [SOCIAL_FEATURES.md](SOCIAL_FEATURES.md))
- SEO metadata and optimised image loading

## Tech stack

- [Next.js](https://nextjs.org/) (App Router) and TypeScript
- [Tailwind CSS](https://tailwindcss.com/) and Framer Motion
- PostgreSQL with [Prisma](https://www.prisma.io/)
- NextAuth.js for admin authentication
- Nextcloud for photo storage
- Deployed on [Vercel](https://vercel.com)

## Getting started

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

## Project structure

```text
src/
├── app/         # pages and API routes
├── components/  # UI components
├── lib/         # utilities and business logic
└── data/        # static data and configuration
prisma/          # database schema and migrations
scripts/         # maintenance and sync scripts
```

## Deployment

The site is deployed on Vercel; see [VERCEL_DEPLOYMENT.md](VERCEL_DEPLOYMENT.md)
for environment variables and troubleshooting.

## Contact

[contact@szark.org](mailto:contact@szark.org)

## License

MIT — see [LICENSE](LICENSE).
