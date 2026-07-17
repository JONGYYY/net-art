import { useState } from "react";
import { motion } from "framer-motion";
import type { PulseStep, ScreenProps } from "../../types";
import { useExperience } from "../../experience";

export function PulseScreen({ step, onAdvance }: ScreenProps<PulseStep>) {
  const { bumpClicks, completeTask } = useExperience();
  const [done, setDone] = useState(false);

  const click = () => {
    if (done) return;
    bumpClicks();
    setDone(true);
    completeTask();
    setTimeout(onAdvance, 900);
  };

  return (
    <div className="py-4 text-center">
      <p className="text-lg font-semibold text-captcha-text">{step.prompt}</p>
      {step.subPrompt && <p className="mt-1 text-sm text-captcha-muted">{step.subPrompt}</p>}

      <div className="flex h-64 items-center justify-center">
        <button
          type="button"
          onClick={click}
          className="relative flex h-40 w-40 items-center justify-center"
          aria-label="feel something"
        >
          {!done ? (
            <>
              <span className="absolute h-24 w-24 animate-breathe rounded-full bg-captcha-accent/20" />
              <span className="absolute h-16 w-16 animate-breathe rounded-full bg-captcha-accent/40 [animation-delay:200ms]" />
              <span className="h-10 w-10 animate-breathe rounded-full bg-captcha-accent" />
            </>
          ) : (
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center"
            >
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-green-500 text-white">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-xs text-captcha-muted">Recorded.</p>
            </motion.div>
          )}
        </button>
      </div>
    </div>
  );
}
