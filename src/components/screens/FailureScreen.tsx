import { useEffect } from "react";
import { motion } from "framer-motion";
import type { FailureStep, ScreenProps } from "../../types";
import { useExperience } from "../../experience";
import { PrimaryButton } from "../ui";

export function FailureScreen({ step, onAdvance }: ScreenProps<FailureStep>) {
  const { bumpClicks, bumpFailure, bumpGlitch } = useExperience();

  useEffect(() => {
    bumpFailure();
    if (step.glitchBump) bumpGlitch(step.glitchBump);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="py-3">
      <div className="mb-4 flex items-center gap-3">
        <motion.div
          initial={{ rotate: -20, scale: 0 }}
          animate={{ rotate: 0, scale: 1 }}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 8v5M12 16.5v.5" strokeLinecap="round" />
            <circle cx="12" cy="12" r="9" />
          </svg>
        </motion.div>
        <h2 className="text-lg font-semibold text-red-600">
          <span className="glitch" data-text={step.title}>
            {step.title}
          </span>
        </h2>
      </div>

      <div className="flex flex-col gap-2">
        {step.lines.map((l, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 + i * 0.4 }}
            className="text-sm leading-relaxed text-captcha-muted"
          >
            {l}
          </motion.p>
        ))}
      </div>

      <div className="mt-6 flex justify-end">
        <PrimaryButton
          variant="danger"
          onClick={() => {
            bumpClicks();
            onAdvance();
          }}
        >
          {step.buttonLabel}
        </PrimaryButton>
      </div>
    </div>
  );
}
