import { useState, type ReactNode } from "react";
import { fallbackGradient } from "../data/images";
import type { ChromeVariant } from "../types";

/* --------------------------------------------------------------------- */
/* TileImage: remote photo with graceful gradient fallback               */
/* --------------------------------------------------------------------- */

export function TileImage({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center text-[10px] text-white/70 ${className}`}
        style={{ background: fallbackGradient(alt || src || "x") }}
      >
        <span className="px-1 text-center leading-tight">{alt}</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      draggable={false}
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}

/* --------------------------------------------------------------------- */
/* PrimaryButton                                                          */
/* --------------------------------------------------------------------- */

export function PrimaryButton({
  children,
  onClick,
  disabled,
  variant = "accent",
  className = "",
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  variant?: "accent" | "ghost" | "danger";
  className?: string;
}) {
  const base =
    "select-none rounded px-5 py-2 text-sm font-medium transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-40";
  const styles: Record<string, string> = {
    accent: "bg-captcha-accent text-white hover:bg-captcha-accentDark active:scale-[0.98]",
    ghost:
      "border border-captcha-border bg-white text-captcha-muted hover:bg-gray-50 active:scale-[0.98]",
    danger: "bg-red-600 text-white hover:bg-red-700 active:scale-[0.98]",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

/* --------------------------------------------------------------------- */
/* DistortedText: the classic wavy CAPTCHA string                        */
/* --------------------------------------------------------------------- */

export function DistortedText({ text }: { text: string }) {
  const chars = text.split("");
  return (
    <div
      className="relative flex select-none items-center justify-center gap-[2px] overflow-hidden rounded bg-[#e8eaed] px-6 py-5"
      style={{
        backgroundImage:
          "repeating-linear-gradient(115deg, rgba(0,0,0,0.05) 0 2px, transparent 2px 9px)",
      }}
    >
      {chars.map((c, i) => {
        const rot = ((i * 37) % 40) - 20;
        const skew = ((i * 53) % 30) - 15;
        const dy = ((i * 29) % 14) - 7;
        return (
          <span
            key={i}
            className="font-mono text-3xl font-bold text-[#3c4043]"
            style={{
              display: "inline-block",
              transform: `rotate(${rot}deg) skewX(${skew}deg) translateY(${dy}px)`,
              textShadow: "1px 1px 0 rgba(0,0,0,0.15)",
              letterSpacing: "-1px",
            }}
          >
            {c}
          </span>
        );
      })}
      <div className="pointer-events-none absolute inset-0">
        <svg width="100%" height="100%" viewBox="0 0 200 60" preserveAspectRatio="none">
          <path
            d="M0 30 Q 50 5 100 32 T 200 28"
            fill="none"
            stroke="rgba(60,64,67,0.5)"
            strokeWidth="1.5"
          />
          <path
            d="M0 42 Q 60 60 120 40 T 200 44"
            fill="none"
            stroke="rgba(60,64,67,0.35)"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- */
/* WidgetChrome: the framing "security widget" card + footer             */
/* --------------------------------------------------------------------- */

const brandForVariant: Record<
  ChromeVariant,
  { name: string; footer: string; tint: string }
> = {
  cloudflare: { name: "SITEGUARD", footer: "Privacy • Terms", tint: "text-orange-500" },
  recaptcha: { name: "hCistern", footer: "Privacy - Terms", tint: "text-captcha-accent" },
  generic: { name: "VERIFY", footer: "Privacy • Terms", tint: "text-captcha-muted" },
  intimate: { name: "verify", footer: "we only want to know you", tint: "text-rose-400" },
  degraded: { name: "V∃RIFY", footer: "pr1v4cy • t3rms", tint: "text-fuchsia-500" },
  void: { name: "", footer: "", tint: "text-white/40" },
};

export function WidgetChrome({
  variant,
  rayId,
  sessionId,
  progressLabel,
  glitchLevel,
  children,
}: {
  variant: ChromeVariant;
  rayId: string;
  sessionId: string;
  progressLabel?: string;
  glitchLevel: number;
  children: ReactNode;
}) {
  const brand = brandForVariant[variant];
  const degraded = variant === "degraded" || glitchLevel >= 4;

  return (
    <div
      className={`w-full max-w-[440px] overflow-hidden rounded-xl border bg-captcha-panel shadow-[0_10px_40px_rgba(0,0,0,0.18)] ${
        degraded ? "border-fuchsia-400/60" : "border-captcha-border"
      } ${glitchLevel >= 5 ? "animate-flicker" : ""}`}
      style={
        degraded
          ? { boxShadow: "0 0 0 1px rgba(217,70,239,0.3), 0 10px 40px rgba(217,70,239,0.25)" }
          : undefined
      }
    >
      <div className="px-6 pb-5 pt-6">{children}</div>

      <div
        className={`flex items-center justify-between border-t px-4 py-2 text-[10px] ${
          degraded ? "border-fuchsia-400/40" : "border-captcha-border"
        }`}
      >
        <div className={`flex items-center gap-1.5 font-semibold tracking-wide ${brand.tint}`}>
          <ShieldGlyph degraded={degraded} />
          <span className={degraded ? "animate-text-jitter" : ""}>{brand.name}</span>
        </div>
        <div className="text-right text-captcha-muted">
          <div>{progressLabel ?? brand.footer}</div>
          <div className="font-mono text-[9px] text-gray-400">
            Ray {rayId} · {sessionId}
          </div>
        </div>
      </div>
    </div>
  );
}

function ShieldGlyph({ degraded }: { degraded: boolean }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={degraded ? "opacity-70" : ""}
    >
      <path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3z" />
    </svg>
  );
}
