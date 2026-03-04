# @musekit/auth

Authentication module for the MuseKit SaaS platform, built on Supabase Auth.

## Overview

This package provides the complete authentication system including login, signup, OAuth, password reset, middleware, and route guards.

## Architecture

```
src/
  clients.ts         — Browser and server Supabase client wrappers
  provider.tsx        — AuthProvider context and useAuth hook
  middleware.ts       — Next.js middleware for protecting routes
  guards.ts           — withAuth, withRole HOCs and requireAuth for API routes
  styles.css          — Self-contained component styles
  components/
    LoginForm.tsx       — Email/password login with OAuth + magic link
    SignupForm.tsx       — Registration with email verification
    PasswordResetForm.tsx — Request reset + set new password
    OAuthCallback.tsx   — Handles OAuth redirect flow
    OAuthButtons.tsx    — Configurable OAuth provider buttons
  index.ts            — Public API barrel export
```

## Dependencies

| Package | Purpose |
|---------|---------|
| @musekit/shared | Shared types, utilities, config |
| @musekit/database | Supabase client factories, schema types, queries |
| @musekit/design-system | UI components (Button, Input, Card, Label) |
| @supabase/ssr | Server-side Supabase auth |
| @supabase/supabase-js | Supabase client library |
| next | Next.js framework (peer dependency) |

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| NEXT_PUBLIC_SUPABASE_URL | Yes | Supabase project URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Yes | Supabase anon/public key |
| SUPABASE_SERVICE_ROLE_KEY | Server only | Service role key for admin operations |

## Supabase Tables Used

- `profiles` — User profile data (read/write)
- `organizations` — Org membership checks (read)
- `team_members` — Role checks (read)
- `feature_toggles` — OAuth provider visibility (read)

## Usage

### AuthProvider

Wrap your app with the AuthProvider:

```tsx
import { AuthProvider } from "@musekit/auth";

function App({ children }) {
  return (
    <AuthProvider redirectTo="https://your-app.com/auth/callback">
      {children}
    </AuthProvider>
  );
}
```

### useAuth Hook

```tsx
import { useAuth } from "@musekit/auth";

function ProfilePage() {
  const { user, loading, signOut } = useAuth();
  if (loading) return <p>Loading...</p>;
  if (!user) return <p>Not signed in</p>;
  return <button onClick={signOut}>Sign out</button>;
}
```

### Middleware

```ts
// middleware.ts
import { authMiddleware } from "@musekit/auth";

export default authMiddleware({
  publicRoutes: ["/", "/login", "/signup", "/api/auth"],
  loginPath: "/login",
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
```

### Route Guards

```tsx
import { withAuth, withRole } from "@musekit/auth";

const ProtectedPage = withAuth(MyPage);
const AdminPage = withRole(AdminDashboard, "admin");
```

### Server-side Auth Check

```ts
import { requireAuth } from "@musekit/auth";

export async function GET(request: Request) {
  const { user, error } = await requireAuth(request);
  if (error) return Response.json({ error }, { status: 401 });
  return Response.json({ user });
}
```

## OAuth Providers

Supported OAuth providers (configurable via feature_toggles table):
- Google
- GitHub
- Apple
- X (Twitter)

## Preview

Run `npm run dev` to see the component preview app on port 5000.
