import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { BootStep, ScreenProps } from "../../types";
import { useExperience } from "../../experience";

type Phase = "checking" | "checkbox" | "verifying" | "done";

export function BootScreen({ step, onAdvance }: ScreenProps<BootStep>) {
  const { bumpClicks, completeTask } = useExperience();
  const [phase, setPhase] = useState<Phase>("checking");
  const [progress, setProgress] = useState(0);

  // fake "checking your browser / connection is secure" progress bar
  useEffect(() => {
    if (phase !== "checking") return;
    const id = setInterval(() => {
      setProgress((p) => {
        const next = p + Math.random() * 18 + 4;
        if (next >= 100) {
          clearInterval(id);
          setTimeout(() => setPhase("checkbox"), 350);
          return 100;
        }
        return next;
      });
    }, 220);
    return () => clearInterval(id);
  }, [phase]);

  const handleCheck = () => {
    bumpClicks();
    setPhase("verifying");
    setTimeout(() => {
      setPhase("done");
      completeTask();
      setTimeout(onAdvance, 700);
    }, 1400);
  };

  if (phase === "checking") {
    return (
      <div className="py-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="h-6 w-6 animate-spin-slow rounded-full border-[3px] border-captcha-accent border-t-transparent" />
          <div>
            <p className="text-[15px] font-medium text-captcha-text">{step.headline}</p>
            <p className="text-xs text-captcha-muted">{step.hostLine}</p>
          </div>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-captcha-accent transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-3 font-mono text-[10px] text-gray-400">
          Verifying you are human. This may take a few seconds.
        </p>
      </div>
    );
  }

  return (
    <div className="py-4">
      <p className="mb-4 text-[13px] text-captcha-muted">
        Before you continue, confirm that you are a real person.
      </p>
      <div className="flex items-center gap-3 rounded-md border border-captcha-border bg-white px-4 py-4">
        <button
          type="button"
          onClick={phase === "checkbox" ? handleCheck : undefined}
          className={`flex h-7 w-7 items-center justify-center rounded border-2 transition-colors ${
            phase === "done"
              ? "border-green-500 bg-green-500"
              : "border-gray-400 bg-white hover:border-captcha-accent"
          }`}
          aria-label={step.checkboxLabel}
        >
          {phase === "verifying" && (
            <span className="h-4 w-4 animate-spin-slow rounded-full border-2 border-captcha-accent border-t-transparent" />
          )}
          {phase === "done" && (
            <motion.svg
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="3"
            >
              <path d="M5 13l4 4L19 7" />
            </motion.svg>
          )}
        </button>
        <span className="flex-1 text-sm text-captcha-text">{step.checkboxLabel}</span>
        <div className="text-[9px] leading-tight text-gray-400">
          <div className="font-semibold tracking-wider text-captcha-muted">SITEGUARD</div>
          <div>Privacy • Terms</div>
        </div>
      </div>
    </div>
  );
}
