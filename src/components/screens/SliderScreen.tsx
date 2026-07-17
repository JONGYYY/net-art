import { useState } from "react";
import type { ScreenProps, SliderStep } from "../../types";
import { useExperience } from "../../experience";
import { PrimaryButton } from "../ui";

export function SliderScreen({ step, onAdvance }: ScreenProps<SliderStep>) {
  const { bumpClicks, completeTask, recordAnswer } = useExperience();
  const [value, setValue] = useState(50);
  const [touched, setTouched] = useState(false);

  const submit = () => {
    bumpClicks();
    recordAnswer(step.recordKey, step.recordQuestion, `${value}%`);
    completeTask();
    onAdvance();
  };

  return (
    <div className="py-2">
      <p className="text-lg font-semibold text-captcha-text">{step.prompt}</p>
      {step.subPrompt && <p className="mt-1 text-sm text-captcha-muted">{step.subPrompt}</p>}

      <div className="mt-8 mb-2 text-center">
        <span className="font-mono text-4xl font-bold text-captcha-accent">
          {touched ? `${value}%` : "— —"}
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => {
          setTouched(true);
          setValue(Number(e.target.value));
        }}
        className="human-range w-full"
      />
      <div className="mt-2 flex justify-between text-xs text-captcha-muted">
        <span>{step.leftLabel}</span>
        <span>{step.rightLabel}</span>
      </div>

      <div className="mt-6 flex justify-end">
        <PrimaryButton onClick={submit} disabled={!touched}>
          Confirm
        </PrimaryButton>
      </div>
    </div>
  );
}
