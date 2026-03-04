# @musekit/auth

## Overview

Authentication module for the MuseKit SaaS platform. Provides login, signup, OAuth, password reset, Next.js middleware, and route protection guards, all built on Supabase Auth.

## Project Structure

```
src/
  clients.ts              — Supabase client wrappers (browser + server)
  provider.tsx             — AuthProvider context + useAuth hook
  middleware.ts            — Next.js auth middleware
  guards.ts                — withAuth, withRole HOCs (client-side)
  server.ts                — requireAuth server-side auth check
  components/
    LoginForm.tsx            — Login with email/password, OAuth, magic link
    SignupForm.tsx            — Registration with email verification
    PasswordResetForm.tsx    — Reset request + new password confirmation
    OAuthCallback.tsx        — OAuth redirect handler
    OAuthButtons.tsx         — Configurable OAuth provider buttons
  index.ts                 — Barrel export

preview/                   — Vite-based component preview app
  main.tsx
  preview.css              — Tailwind CSS entry + preview layout

index.html                 — Preview app entry HTML
vite.preview.config.ts     — Vite config for preview (port 5000)
tailwind.config.js         — Tailwind CSS configuration
postcss.config.js          — PostCSS configuration
```

## Key Dependencies

- @musekit/shared (github:SpeckledDarth/musekit-shared)
- @musekit/database (github:SpeckledDarth/musekit-database)
- @musekit/design-system (github:SpeckledDarth/musekit-design-system)
- @supabase/ssr, @supabase/supabase-js
- Tailwind CSS for component styling
- next (peer), react, react-dom

## Development

- **Preview app**: `npm run dev` — Runs Vite dev server on port 5000
- **Build**: `npm run build` — Compiles TypeScript to dist/
- **Type check**: `npm run typecheck`

## Environment Variables

- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon key
- `SUPABASE_SERVICE_ROLE_KEY` — Service role key (server-side only)

## Workflow

- **Start application**: `npx vite --config vite.preview.config.ts` on port 5000

## Form Components

All form components use `@musekit/design-system` primitives (Button, Input, Card, Label). OAuth provider buttons are controlled by `featureToggles` prop which maps to the `feature_toggles` Supabase table.
