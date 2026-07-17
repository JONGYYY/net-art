import { useState } from "react";
import type { ChoiceStep, ScreenProps } from "../../types";
import { useExperience } from "../../experience";
import { PrimaryButton } from "../ui";

export function ChoiceScreen({ step, onAdvance }: ScreenProps<ChoiceStep>) {
  const { bumpClicks, completeTask, recordAnswer } = useExperience();
  const [chosen, setChosen] = useState<Set<string>>(new Set());

  const pick = (id: string) => {
    bumpClicks();
    setChosen((prev) => {
      const next = new Set(step.multi ? prev : []);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const submit = () => {
    bumpClicks();
    const labels = step.options
      .filter((o) => chosen.has(o.id))
      .map((o) => o.label)
      .join(", ");
    recordAnswer(step.recordKey, step.recordQuestion, labels || "no answer");
    completeTask();
    onAdvance();
  };

  return (
    <div className="py-2">
      <p className="text-lg font-semibold text-captcha-text">{step.prompt}</p>
      {step.subPrompt && <p className="mt-1 text-sm text-captcha-muted">{step.subPrompt}</p>}

      <div className="mt-4 flex flex-col gap-2">
        {step.options.map((o) => {
          const active = chosen.has(o.id);
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => pick(o.id)}
              className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-all active:scale-[0.99] ${
                active
                  ? "border-captcha-accent bg-blue-50 text-captcha-text"
                  : "border-captcha-border bg-white text-captcha-text hover:bg-gray-50"
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                  active ? "border-captcha-accent bg-captcha-accent" : "border-gray-300"
                }`}
              >
                {active && (
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4">
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </span>
              {o.label}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex justify-end">
        <PrimaryButton onClick={submit} disabled={chosen.size === 0}>
          {step.buttonLabel ?? "Continue"}
        </PrimaryButton>
      </div>
    </div>
  );
}
