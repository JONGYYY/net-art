import { useState } from "react";
import { motion } from "framer-motion";
import type { ScreenProps, TextCaptchaStep } from "../../types";
import { useExperience } from "../../experience";
import { DistortedText, PrimaryButton } from "../ui";

export function TextCaptcha({ step, onAdvance }: ScreenProps<TextCaptchaStep>) {
  const { bumpClicks, completeTask, bumpFailure } = useExperience();
  const [value, setValue] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    bumpClicks();
    const a = step.caseSensitive ? step.answer : step.answer.toLowerCase();
    const v = step.caseSensitive ? value.trim() : value.trim().toLowerCase();
    if (v === a) {
      completeTask();
      onAdvance();
    } else {
      bumpFailure();
      setError("That doesn't match. Try again.");
      setShakeKey((k) => k + 1);
      setValue("");
    }
  };

  return (
    <div>
      <div className="mb-3 rounded-md bg-gray-100 px-4 py-3">
        <p className="text-[13px] font-medium text-captcha-text">{step.prompt}</p>
        {step.hint && <p className="mt-0.5 text-xs text-captcha-muted">{step.hint}</p>}
      </div>

      <motion.div
        key={shakeKey}
        animate={shakeKey ? { x: [0, -8, 8, -6, 6, 0] } : {}}
        transition={{ duration: 0.4 }}
      >
        <DistortedText text={step.display ?? step.answer} />
      </motion.div>

      <input
        autoFocus
        value={value}
        onChange={(e) => {
          setError(null);
          setValue(e.target.value);
        }}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        placeholder="Type the characters you see"
        className="mt-3 w-full rounded border border-captcha-border px-3 py-2 text-sm outline-none focus:border-captcha-accent"
      />

      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-red-500">{error}</span>
        <PrimaryButton onClick={submit} disabled={value.trim().length === 0}>
          Verify
        </PrimaryButton>
      </div>
    </div>
  );
}
