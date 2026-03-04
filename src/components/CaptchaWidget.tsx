"use client";

import {
  useEffect,
  useRef,
  useImperativeHandle,
  forwardRef,
  useCallback,
} from "react";

type CaptchaProvider = "hcaptcha" | "recaptcha-v2" | "recaptcha-v3" | "turnstile";

export interface CaptchaWidgetProps {
  provider: CaptchaProvider;
  siteKey: string;
  onVerify: (token: string) => void;
  onError?: (error: string) => void;
  onExpire?: () => void;
}

export interface CaptchaWidgetRef {
  reset: () => void;
}

const SCRIPT_URLS: Record<CaptchaProvider, string> = {
  hcaptcha: "https://js.hcaptcha.com/1/api.js?render=explicit",
  "recaptcha-v2": "https://www.google.com/recaptcha/api.js?render=explicit",
  "recaptcha-v3": "https://www.google.com/recaptcha/api.js?render=explicit",
  turnstile: "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit",
};

function getScriptId(provider: CaptchaProvider): string {
  return `mk-captcha-${provider}`;
}

function getOnloadName(provider: CaptchaProvider): string {
  const safe = provider.replace("-", "_");
  return `__mkCaptcha_${safe}_onLoad`;
}

const activeWidgets: Record<string, number> = {};

declare global {
  interface Window {
    [key: string]: unknown;
    hcaptcha?: {
      render: (container: string | HTMLElement, params: Record<string, unknown>) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
    grecaptcha?: {
      render: (container: string | HTMLElement, params: Record<string, unknown>) => string;
      reset: (widgetId: string) => void;
      execute: (widgetId: string) => void;
    };
    turnstile?: {
      render: (container: string | HTMLElement, params: Record<string, unknown>) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

export const CaptchaWidget = forwardRef<CaptchaWidgetRef, CaptchaWidgetProps>(
  function CaptchaWidget({ provider, siteKey, onVerify, onError, onExpire }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const widgetIdRef = useRef<string | null>(null);
    const mountedRef = useRef(true);

    const onVerifyRef = useRef(onVerify);
    const onErrorRef = useRef(onError);
    const onExpireRef = useRef(onExpire);
    onVerifyRef.current = onVerify;
    onErrorRef.current = onError;
    onExpireRef.current = onExpire;

    const resetWidget = useCallback(() => {
      const wid = widgetIdRef.current;
      if (wid === null) return;

      try {
        if (provider === "hcaptcha" && window.hcaptcha) {
          window.hcaptcha.reset(wid);
        } else if (
          (provider === "recaptcha-v2" || provider === "recaptcha-v3") &&
          window.grecaptcha
        ) {
          window.grecaptcha.reset(wid);
        } else if (provider === "turnstile" && window.turnstile) {
          window.turnstile.reset(wid);
        }
      } catch {
        // widget may already be removed
      }
    }, [provider]);

    useImperativeHandle(ref, () => ({ reset: resetWidget }), [resetWidget]);

    useEffect(() => {
      mountedRef.current = true;
      const scriptId = getScriptId(provider);
      const onloadName = getOnloadName(provider);

      activeWidgets[provider] = (activeWidgets[provider] || 0) + 1;

      function renderWidget() {
        if (!mountedRef.current || !containerRef.current) return;
        if (widgetIdRef.current !== null) return;

        const verifyCallback = (token: string) => {
          if (mountedRef.current) onVerifyRef.current(token);
        };
        const errorCallback = (err: string) => {
          if (mountedRef.current) onErrorRef.current?.(err);
        };
        const expireCallback = () => {
          if (mountedRef.current) onExpireRef.current?.();
        };

        try {
          if (provider === "hcaptcha" && window.hcaptcha) {
            widgetIdRef.current = window.hcaptcha.render(containerRef.current, {
              sitekey: siteKey,
              callback: verifyCallback,
              "error-callback": errorCallback,
              "expired-callback": expireCallback,
            });
          } else if (provider === "recaptcha-v2" && window.grecaptcha) {
            widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
              sitekey: siteKey,
              callback: verifyCallback,
              "error-callback": errorCallback,
              "expired-callback": expireCallback,
            });
          } else if (provider === "recaptcha-v3" && window.grecaptcha) {
            widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
              sitekey: siteKey,
              callback: verifyCallback,
              "error-callback": errorCallback,
              size: "invisible",
            });
            window.grecaptcha.execute(widgetIdRef.current);
          } else if (provider === "turnstile" && window.turnstile) {
            widgetIdRef.current = window.turnstile.render(containerRef.current, {
              sitekey: siteKey,
              callback: verifyCallback,
              "error-callback": errorCallback,
              "expired-callback": expireCallback,
            });
          }
        } catch (e) {
          onErrorRef.current?.(
            e instanceof Error ? e.message : "Failed to render CAPTCHA"
          );
        }
      }

      const existingScript = document.getElementById(scriptId);
      if (existingScript) {
        renderWidget();
        if (widgetIdRef.current === null) {
          window[onloadName] = renderWidget;
        }
      } else {
        window[onloadName] = renderWidget;
        const script = document.createElement("script");
        script.id = scriptId;
        script.src = `${SCRIPT_URLS[provider]}&onload=${onloadName}`;
        script.async = true;
        script.defer = true;
        script.onerror = () => {
          onErrorRef.current?.("Failed to load CAPTCHA script");
        };
        document.head.appendChild(script);
      }

      return () => {
        mountedRef.current = false;
        const wid = widgetIdRef.current;
        if (wid !== null) {
          try {
            if (provider === "hcaptcha" && window.hcaptcha) {
              window.hcaptcha.remove(wid);
            } else if (provider === "turnstile" && window.turnstile) {
              window.turnstile.remove(wid);
            }
          } catch {
            // cleanup best-effort
          }
          widgetIdRef.current = null;
        }

        activeWidgets[provider] = (activeWidgets[provider] || 1) - 1;

        if (activeWidgets[provider] <= 0) {
          delete window[onloadName];
          const scriptEl = document.getElementById(scriptId);
          if (scriptEl) {
            scriptEl.remove();
          }
          delete activeWidgets[provider];
        }
      };
    }, [provider, siteKey]);

    if (provider === "recaptcha-v3") {
      return <div ref={containerRef} />;
    }

    return (
      <div className="flex justify-center py-2">
        <div ref={containerRef} />
      </div>
    );
  }
);
