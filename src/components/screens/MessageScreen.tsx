import { motion } from "framer-motion";
import type { MessageStep, ScreenProps } from "../../types";
import { useExperience } from "../../experience";
import { PrimaryButton } from "../ui";

export function MessageScreen({ step, onAdvance }: ScreenProps<MessageStep>) {
  const { bumpClicks } = useExperience();
  const tone = step.tone ?? "neutral";

  const toneClass: Record<string, string> = {
    neutral: "text-captcha-text",
    warm: "text-rose-500",
    cold: "text-slate-500",
    glitch: "text-fuchsia-600",
  };

  return (
    <div className="py-4">
      <div className="flex flex-col gap-3">
        {step.lines.map((line, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.5 + 0.15, duration: 0.5 }}
            className={`text-[15px] leading-relaxed ${toneClass[tone]} ${
              tone === "glitch" ? "font-mono" : ""
            }`}
          >
            {line}
          </motion.p>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: step.lines.length * 0.5 + 0.4 }}
        className="mt-6 flex justify-end"
      >
        <PrimaryButton
          onClick={() => {
            bumpClicks();
            onAdvance();
          }}
        >
          {step.buttonLabel}
        </PrimaryButton>
      </motion.div>
    </div>
  );
}
