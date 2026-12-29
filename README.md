# Topr: Payment Wallet

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-runtime-fbf0df?style=flat-square&logo=bun&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Biome](https://img.shields.io/badge/Biome-linter-60A5FA?style=flat-square&logo=biome&logoColor=white)
[![Backend](https://img.shields.io/badge/Backend-Youssef--codin%2Ftopr-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Youssef-codin/topr)

Send money, schedule transfers, manage your wallet balance.

---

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

---

## Commands

| Command          | Description                   |
| ---------------- | ----------------------------- |
| `bun run dev`    | Start dev server on port 8000 |
| `bun run build`  | Production build              |
| `bun run test`   | Unit tests                    |
| `bun run deploy` | Build and upload to Pages     |
| `bun run lint`   | Lint with Biome               |
| `bun run format` | Format with Biome             |

---

## Tech Stack

|                   |                              |
| ----------------- | ---------------------------- |
| **Framework**     | React 19 + TypeScript        |
| **Build**         | Vite 8 + Bun                 |
| **Routing**       | TanStack Router (file-based) |
| **Data Fetching** | TanStack Query v5            |
| **State**         | Zustand            |
| **Forms**         | TanStack Form + Zod        |
| **Styling**       | Tailwind v4 + shadcn/ui      |
| **Payments**      | Stripe                       |

---

## Testing Payments (Stripe)

| Card                  | Result    |
| --------------------- | --------- |
| `4242 4242 4242 4242` | Success   |
| `4000 0000 0000 9995` | Declined  |
| `4000 0027 6000 3184` | 3D Secure |

Expiry: any future date · CVC: any 3 digits · ZIP: any 5 digits
