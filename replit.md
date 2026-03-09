# @musekit/auth

## Overview

Authentication module for the MuseKit SaaS platform. Provides login, signup, OAuth, password reset, CAPTCHA verification, Next.js middleware, and route protection guards, all built on Supabase Auth.

## Project Structure

```
src/
  clients.ts              — Supabase client wrappers (browser + server)
  provider.tsx             — AuthProvider context + useAuth hook
  middleware.ts            — Next.js auth middleware
  guards.ts                — withAuth, withRole HOCs (client-side)
  server.ts                — requireAuth server-side auth check
  components/
    LoginForm.tsx            — Login with email/password, OAuth, magic link, CAPTCHA
    SignupForm.tsx            — Registration with email verification, CAPTCHA
    PasswordResetForm.tsx    — Reset request + new password confirmation
    OAuthCallback.tsx        — OAuth redirect handler
    OAuthButtons.tsx         — Configurable OAuth provider buttons
    CaptchaWidget.tsx        — Shared CAPTCHA component (hCaptcha, reCAPTCHA v2/v3, Turnstile)
  index.ts                 — Barrel export

preview/                   — Vite-based component preview app
  main.tsx
  preview.css              — Tailwind CSS entry + preview layout

docs/                      — Planning and design documents
  captcha-integration-plan.md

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

## Theming / CSS Variables

All components use semantic Tailwind classes backed by CSS variables from the shared design system preset. No hardcoded color values (bg-white, bg-gray-*, text-gray-*, border-gray-*, etc.) are used in src/. Key mappings:

- Backgrounds: `bg-card`, `bg-background`, `bg-destructive/10`
- Text: `text-foreground`, `text-muted-foreground`, `text-destructive`, `text-primary`
- Borders: `border-border`, `border-input`, `border-destructive/20`
- Buttons: `bg-primary text-primary-foreground` (via design system Button component)

## CAPTCHA Support

LoginForm and SignupForm accept optional CAPTCHA props:

- `captchaEnabled` — whether to show CAPTCHA (default: false)
- `captchaProvider` — `'hcaptcha'`, `'recaptcha-v2'`, `'recaptcha-v3'`, or `'turnstile'`
- `captchaSiteKey` — the site key for the chosen provider

When disabled (default), forms behave exactly as before. When enabled, the CAPTCHA widget renders above the submit button, submit is blocked until verified (for interactive providers), and the token is passed to Supabase Auth. CAPTCHA scripts are dynamically loaded only when the component is mounted.

The `CaptchaWidget` component is also exported standalone for custom use cases.
