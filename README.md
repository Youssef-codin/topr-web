<p align="center">
  <img src="docs/assets/banner.svg" alt="topr: one wallet to add, send and schedule money" width="100%">
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-087EA4?style=flat-square&logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="Bun" src="https://img.shields.io/badge/Bun-0C0D0F?style=flat-square&logo=bun&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white">
  <img alt="TanStack" src="https://img.shields.io/badge/TanStack-C2410C?style=flat-square&logo=tanstack&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind%20CSS-0E7490?style=flat-square&logo=tailwindcss&logoColor=white">
  <img alt="Stripe" src="https://img.shields.io/badge/Stripe-635BFF?style=flat-square&logo=stripe&logoColor=white">
  <img alt="Cloudflare Pages" src="https://img.shields.io/badge/Cloudflare%20Pages-C2570C?style=flat-square&logo=cloudflarepages&logoColor=white">
  <img alt="Biome" src="https://img.shields.io/badge/Biome-2563EB?style=flat-square&logo=biome&logoColor=white">
</p>

<p align="center">
  <a href="https://topr.portl.software"><strong>Try it live</strong></a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#commands">Commands</a> ·
  <a href="#tech-stack">Tech stack</a> ·
  <a href="#testing-payments-stripe">Test cards</a> ·
  <a href="https://github.com/Youssef-codin/topr">Backend</a>
</p>

# Topr web

The web app for Topr, a digital wallet. A portfolio project, not a real bank.

- **Add money.** Top up your balance by card, through Stripe.
- **Send it.** Find someone by username and pay them from your balance.
- **Schedule it.** Pick a date and time, and the transfer runs by itself.

| Repo                                            | Does                                      |
| ----------------------------------------------- | ----------------------------------------- |
| **topr-web**                                    | the web app, this repo                    |
| [topr](https://github.com/Youssef-codin/topr)   | the wallet API and its ledger, in Go      |
| [portl](https://github.com/Youssef-codin/portl) | sign-in, and the gateway in front of topr |

## Quick Start

```bash
bun install
cp .env.example .env   # then fill it in
bun run dev
```

Visit `http://localhost:8000`.

Signing in is [portl](https://github.com/Youssef-codin/portl)'s job: this app sends the browser to portl's
pages and trades the session cookie for an access token. portl only answers the web origin it was given, so to sign
in locally, run portl with `TOPR_WEB_ORIGIN=http://localhost:8000` and `TOPR_URL` pointing at a local
[topr](https://github.com/Youssef-codin/topr), and set `VITE_API_URL=http://localhost:3000/pay`.

## Deploying

A Cloudflare Pages project that topr's Terraform creates, at `topr.portl.software`. `bun run deploy` builds with the
values in `.env` and uploads `dist/`.

`old-site/` is the "NexusPay is now Topr" page at the old `workers.dev` address. It is a separate Worker:
`bunx wrangler deploy -c old-site/wrangler.jsonc`.

## Commands

| Command          | Description                   |
| ---------------- | ----------------------------- |
| `bun run dev`    | Start dev server on port 8000 |
| `bun run build`  | Production build              |
| `bun run test`   | Unit tests                    |
| `bun run deploy` | Build and upload to Pages     |
| `bun run lint`   | Lint with Biome               |
| `bun run format` | Format with Biome             |

## Tech Stack

| Part              | Uses                         |
| ----------------- | ---------------------------- |
| **Framework**     | React 19 + TypeScript        |
| **Build**         | Vite 8 + Bun                 |
| **Routing**       | TanStack Router (file-based) |
| **Data Fetching** | TanStack Query v5            |
| **State**         | Zustand                      |
| **Forms**         | TanStack Form + Zod          |
| **Styling**       | Tailwind v4 + shadcn/ui      |
| **Payments**      | Stripe                       |

## Testing Payments (Stripe)

| Card                  | Result    |
| --------------------- | --------- |
| `4242 4242 4242 4242` | Success   |
| `4000 0000 0000 9995` | Declined  |
| `4000 0027 6000 3184` | 3D Secure |

Expiry: any future date · CVC: any 3 digits · ZIP: any 5 digits
