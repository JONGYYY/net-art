import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { ConfessionStep, ScreenProps } from "../../types";
import { useExperience } from "../../experience";

export function ConfessionScreen({ step, onAdvance }: ScreenProps<ConfessionStep>) {
  const { bumpClicks, completeTask, recordAnswer } = useExperience();
  const [index, setIndex] = useState(0);
  const [yesCount, setYesCount] = useState(0);

  const answer = (yes: boolean) => {
    bumpClicks();
    if (yes) setYesCount((c) => c + 1);
    const next = index + 1;
    if (next >= step.questions.length) {
      recordAnswer(
        step.recordKey,
        step.prompt,
        `answered "yes" ${yesCount + (yes ? 1 : 0)} of ${step.questions.length} times`
      );
      completeTask();
      onAdvance();
    } else {
      setIndex(next);
    }
  };

  return (
    <div className="py-2 text-center">
      <p className="mb-1 text-xs uppercase tracking-widest text-captcha-muted">{step.prompt}</p>
      <p className="mb-5 font-mono text-[11px] text-gray-400">
        {index + 1} / {step.questions.length}
      </p>

      <div className="relative flex min-h-[140px] items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={index}
            initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -20, filter: "blur(4px)" }}
            transition={{ duration: 0.35 }}
            className="px-2 text-xl font-medium leading-snug text-captcha-text"
          >
            {step.questions[index]}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="mt-5 flex justify-center gap-3">
        <button
          type="button"
          onClick={() => answer(false)}
          className="w-28 rounded-lg border border-captcha-border bg-white py-3 text-sm font-medium text-captcha-muted transition hover:bg-gray-50 active:scale-95"
        >
          No
        </button>
        <button
          type="button"
          onClick={() => answer(true)}
          className="w-28 rounded-lg bg-captcha-accent py-3 text-sm font-medium text-white transition hover:bg-captcha-accentDark active:scale-95"
        >
          Yes
        </button>
      </div>
    </div>
  );
}
