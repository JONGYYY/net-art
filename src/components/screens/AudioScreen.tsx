import { useState } from "react";
import { motion } from "framer-motion";
import type { AudioStep, ScreenProps } from "../../types";
import { useExperience } from "../../experience";
import { PrimaryButton } from "../ui";
import { playBreath, playHeartbeat } from "../../data/audio";

export function AudioScreen({ step, onAdvance }: ScreenProps<AudioStep>) {
  const { bumpClicks, completeTask, bumpFailure, recordAnswer } = useExperience();
  const [value, setValue] = useState("");
  const [played, setPlayed] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [note, setNote] = useState<string | null>(null);

  const play = () => {
    bumpClicks();
    setPlayed(true);
    if (step.soundLabel.toLowerCase().includes("breath")) playBreath();
    else playHeartbeat();
  };

  const submit = () => {
    bumpClicks();
    recordAnswer(`audio-${step.id}`, step.prompt, value.trim());
    // whatever you type, the machine insists it heard something else — once.
    if (attempts === 0) {
      bumpFailure();
      setAttempts(1);
      setNote("That's not what we heard. Listen again.");
      setValue("");
      return;
    }
    completeTask();
    onAdvance();
  };

  return (
    <div className="py-2">
      <p className="text-lg font-semibold text-captcha-text">{step.prompt}</p>
      {step.subPrompt && <p className="mt-1 text-sm text-captcha-muted">{step.subPrompt}</p>}

      <div className="mt-5 flex items-center gap-4 rounded-lg border border-captcha-border bg-gray-50 px-4 py-4">
        <button
          type="button"
          onClick={play}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-captcha-accent text-white active:scale-95"
          aria-label="play audio"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        </button>
        <div className="flex flex-1 items-center gap-[3px]">
          {Array.from({ length: 28 }).map((_, i) => (
            <motion.span
              key={i}
              className="w-full rounded bg-captcha-accent/60"
              animate={
                played
                  ? { height: [6, 6 + ((i * 13) % 26), 6] }
                  : { height: 6 }
              }
              transition={{
                duration: 1.2,
                repeat: played ? Infinity : 0,
                delay: (i % 7) * 0.08,
              }}
              style={{ height: 6 }}
            />
          ))}
        </div>
      </div>
      <p className="mt-2 font-mono text-[11px] text-gray-400">{step.soundLabel}</p>

      <input
        value={value}
        onChange={(e) => {
          setNote(null);
          setValue(e.target.value);
        }}
        onKeyDown={(e) => e.key === "Enter" && played && value.trim() && submit()}
        placeholder="Type what you hear"
        className="mt-3 w-full rounded-lg border border-captcha-border px-3 py-2 text-sm outline-none focus:border-captcha-accent"
      />

      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-red-500">{note}</span>
        <PrimaryButton onClick={submit} disabled={!played || value.trim().length === 0}>
          Verify
        </PrimaryButton>
      </div>
    </div>
  );
}
