import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { ScreenProps, TextInputStep } from "../../types";
import { useExperience } from "../../experience";
import { PrimaryButton } from "../ui";

export function TextInputScreen({ step, onAdvance }: ScreenProps<TextInputStep>) {
  const { bumpClicks, completeTask, recordAnswer } = useExperience();
  const [value, setValue] = useState("");
  const [reactionIndex, setReactionIndex] = useState(-1);

  const minLength = step.minLength ?? 1;
  const canSubmit = value.trim().length >= minLength;

  // reveal "system" whispers as the response grows
  const reactions = useMemo(() => step.liveReactions ?? [], [step.liveReactions]);
  useEffect(() => {
    if (!reactions.length) return;
    const len = value.trim().length;
    // step through reactions based on how much has been typed
    const idx = Math.min(reactions.length - 1, Math.floor(len / 14) - 1);
    setReactionIndex(idx);
  }, [value, reactions]);

  const submit = () => {
    bumpClicks();
    recordAnswer(step.recordKey, step.recordQuestion, value.trim());
    completeTask();
    onAdvance();
  };

  return (
    <div className="py-2">
      <p className="text-lg font-semibold text-captcha-text">{step.prompt}</p>
      {step.subPrompt && <p className="mt-1 text-sm text-captcha-muted">{step.subPrompt}</p>}

      {step.multiline ? (
        <textarea
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={step.placeholder}
          rows={4}
          className="mt-4 w-full resize-none rounded-lg border border-captcha-border px-3 py-2 text-sm outline-none focus:border-captcha-accent"
        />
      ) : (
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && canSubmit && submit()}
          placeholder={step.placeholder}
          className="mt-4 w-full rounded-lg border border-captcha-border px-3 py-2 text-sm outline-none focus:border-captcha-accent"
        />
      )}

      <div className="min-h-[20px] pt-2">
        <AnimatePresence mode="wait">
          {reactionIndex >= 0 && reactions[reactionIndex] && (
            <motion.p
              key={reactionIndex}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="font-mono text-xs italic text-rose-400"
            >
              {reactions[reactionIndex]}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-[11px] text-gray-400">
          {canSubmit ? "" : `at least ${minLength} characters`}
        </span>
        <PrimaryButton onClick={submit} disabled={!canSubmit}>
          {step.buttonLabel ?? "Submit"}
        </PrimaryButton>
      </div>
    </div>
  );
}
