import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { ImageGridStep, ScreenProps } from "../../types";
import { useExperience } from "../../experience";
import { PrimaryButton, TileImage } from "../ui";

export function ImageGrid({ step, onAdvance }: ScreenProps<ImageGridStep>) {
  const { bumpClicks, completeTask, bumpFailure, recordAnswer } = useExperience();
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [shakeKey, setShakeKey] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  const toggle = (i: number) => {
    bumpClicks();
    setErrorMsg(null);
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const canSubmit = useMemo(() => {
    switch (step.verifyMode) {
      case "any":
        return selected.size >= 1;
      case "min":
        return selected.size >= (step.min ?? 1);
      case "correct":
      case "none":
        return true;
    }
  }, [selected, step]);

  const verify = () => {
    bumpClicks();
    if (step.recordKey) {
      const chosen = [...selected].map((i) => step.tiles[i]?.alt).filter(Boolean);
      recordAnswer(step.recordKey, step.prompt, chosen.join(", ") || "nothing at all");
    }

    if (step.verifyMode === "correct") {
      const correctSet = new Set(
        step.tiles.map((t, i) => (t.correct ? i : -1)).filter((i) => i >= 0)
      );
      const ok =
        selected.size === correctSet.size &&
        [...selected].every((i) => correctSet.has(i));
      // Behave like a real reCAPTCHA: nudge once, then let the viewer
      // through regardless. Never trap them on a task that can't be "won".
      if (!ok && attempts < 1) {
        bumpFailure();
        setAttempts((a) => a + 1);
        setErrorMsg("Please try again. Select all matching images.");
        setShakeKey((k) => k + 1);
        setSelected(new Set());
        return;
      }
    }
    completeTask();
    onAdvance();
  };

  return (
    <div className="no-select">
      <div className="mb-3 rounded-md bg-captcha-accent px-4 py-3 text-white">
        <p className="text-[13px] leading-tight opacity-90">Select all images</p>
        <p className="text-lg font-semibold leading-snug">{step.prompt}</p>
        {step.subPrompt && <p className="mt-1 text-xs opacity-90">{step.subPrompt}</p>}
      </div>

      <motion.div
        key={shakeKey}
        animate={shakeKey ? { x: [0, -8, 8, -6, 6, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${step.columns}, minmax(0,1fr))` }}
      >
        {step.tiles.map((tile, i) => {
          const isSel = selected.has(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => toggle(i)}
              className="relative aspect-square overflow-hidden rounded-sm bg-gray-200 transition-transform active:scale-95"
            >
              <TileImage src={tile.src} alt={tile.alt} />
              {isSel && (
                <>
                  <div className="absolute inset-0 bg-white/50" />
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-captcha-accent text-white shadow"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </motion.div>
                </>
              )}
            </button>
          );
        })}
      </motion.div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-red-500">{errorMsg}</span>
        <PrimaryButton onClick={verify} disabled={!canSubmit}>
          {step.buttonLabel ?? "Verify"}
        </PrimaryButton>
      </div>
    </div>
  );
}
