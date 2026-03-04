# MuseKit Auth — CAPTCHA Integration Plan

**Package:** @musekit/auth  
**Gap:** #26 — CAPTCHA on Auth Forms (MEDIUM)  
**Depends on:** Admin module completing CAPTCHA admin config (Gap 10 in musekit-admin) — the admin provides the settings, this module consumes them.

---

## Summary

Add optional CAPTCHA support to LoginForm and SignupForm. When enabled via props, the correct CAPTCHA provider widget (hCaptcha, reCAPTCHA v2/v3, or Cloudflare Turnstile) renders on the form, and the resulting token is passed to Supabase Auth. When disabled (default), forms behave exactly as they do today — zero visual or behavioral changes.

---

## Sprint 1 (Single Session)

This is a self-contained sprint. All tasks below will be completed and verified in one session.

---

### Task 1: Create CaptchaWidget Component

**New file:** `src/components/CaptchaWidget.tsx`

Build a shared, reusable CAPTCHA component with the following interface:

```ts
interface CaptchaWidgetProps {
  provider: 'hcaptcha' | 'recaptcha-v2' | 'recaptcha-v3' | 'turnstile';
  siteKey: string;
  onVerify: (token: string) => void;
  onError?: (error: string) => void;
  onExpire?: () => void;
}
```

What the widget handles:

- **Dynamic script loading** — loads the correct provider script only when the component mounts, removes it on unmount
  - hCaptcha: `https://js.hcaptcha.com/1/api.js`
  - reCAPTCHA v2/v3: `https://www.google.com/recaptcha/api.js`
  - Turnstile: `https://challenges.cloudflare.com/turnstile/v0/api.js`
- **Rendering** — creates the CAPTCHA container and initializes the provider widget
- **Callbacks** — wires up verify, error, and expire handlers
- **Reset support** — exposes a `reset()` method via React `forwardRef` + `useImperativeHandle` so parent forms can reset the widget on submission failure
- **Cleanup** — properly tears down the widget and removes injected scripts on unmount

**Acceptance:**
- Component renders each of the four provider types
- Calls `onVerify` with a token string on successful verification
- `reset()` ref method clears the current verification state
- No scripts are loaded when the component is not mounted

---

### Task 2: Update AuthProvider to Accept CAPTCHA Tokens

**Modified file:** `src/provider.tsx`

The current `signIn` and `signUp` functions in the auth context don't accept a CAPTCHA token. Update them:

| Function | Current Signature | New Signature |
|----------|-------------------|---------------|
| `signIn` | `(email, password)` | `(email, password, captchaToken?)` |
| `signUp` | `(email, password)` | `(email, password, captchaToken?)` |

Pass the token to Supabase via `options.captchaToken`:

```ts
await supabase.auth.signInWithPassword({
  email,
  password,
  options: { captchaToken }
});
```

**Acceptance:**
- Both functions accept an optional third `captchaToken` parameter
- Token is forwarded to Supabase when provided
- Existing calls without a token continue to work with no changes needed

---

### Task 3: Integrate CAPTCHA into LoginForm

**Modified file:** `src/components/LoginForm.tsx`

Add three optional props to LoginFormProps:

```ts
captchaEnabled?: boolean;
captchaProvider?: 'hcaptcha' | 'recaptcha-v2' | 'recaptcha-v3' | 'turnstile';
captchaSiteKey?: string;
```

When `captchaEnabled` is true:
- Render `CaptchaWidget` above the submit button
- Track the CAPTCHA token in component state
- Disable the submit button until a token is available (for v2/hCaptcha/Turnstile) or auto-resolve (for v3)
- Pass the token to `signIn(email, password, captchaToken)`
- Reset the CAPTCHA widget on submission failure (call the ref's `reset()`)
- Clear the token state on expiry

When `captchaEnabled` is false or undefined:
- No changes — form works identically to today

**Acceptance:**
- CAPTCHA renders when enabled, hidden when disabled
- Submit blocked until CAPTCHA completed (interactive providers)
- Token passed to Supabase on sign-in
- Widget resets on auth failure
- No regressions when CAPTCHA is off

---

### Task 4: Integrate CAPTCHA into SignupForm

**Modified file:** `src/components/SignupForm.tsx`

Same pattern as Task 3 — identical prop interface and behavior, applied to the signup form.

- Add `captchaEnabled`, `captchaProvider`, `captchaSiteKey` props
- Render CaptchaWidget when enabled
- Track token, disable submit, pass to `signUp(email, password, captchaToken)`
- Reset on failure

**Acceptance:**
- Mirrors LoginForm CAPTCHA behavior exactly
- No regressions when CAPTCHA is off

---

### Task 5: Export and Preview

**Modified files:** `src/index.ts`, `preview/main.tsx`, `replit.md`

- Export `CaptchaWidget` from the package barrel (`src/index.ts`)
- Add a CAPTCHA toggle to the preview app so you can visually test forms with CAPTCHA on/off (using hCaptcha's public test site key `10000000-ffff-ffff-ffff-000000000001`)
- Update `replit.md` to document the new CAPTCHA props and CaptchaWidget component

**Acceptance:**
- `CaptchaWidget` is importable from `@musekit/auth`
- Preview app lets you toggle CAPTCHA on/off and see the widget render
- Documentation reflects the new feature

---

## Files Changed

| File | Action |
|------|--------|
| `src/components/CaptchaWidget.tsx` | **New** |
| `src/provider.tsx` | Modified (signIn/signUp signatures) |
| `src/components/LoginForm.tsx` | Modified (CAPTCHA props + widget) |
| `src/components/SignupForm.tsx` | Modified (CAPTCHA props + widget) |
| `src/index.ts` | Modified (add CaptchaWidget export) |
| `preview/main.tsx` | Modified (CAPTCHA toggle in preview) |
| `replit.md` | Modified (document CAPTCHA feature) |

## No New Dependencies

All four CAPTCHA providers are loaded via dynamic script injection at runtime. No npm packages need to be installed.
