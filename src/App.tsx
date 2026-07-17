import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExperienceProvider, useExperience } from "./experience";
import { steps } from "./data/steps";
import type { Step } from "./types";
import { WidgetChrome } from "./components/ui";

import { BootScreen } from "./components/screens/BootScreen";
import { ImageGrid } from "./components/screens/ImageGrid";
import { TextCaptcha } from "./components/screens/TextCaptcha";
import { SliderScreen } from "./components/screens/SliderScreen";
import { ChoiceScreen } from "./components/screens/ChoiceScreen";
import { TextInputScreen } from "./components/screens/TextInputScreen";
import { PulseScreen } from "./components/screens/PulseScreen";
import { AudioScreen } from "./components/screens/AudioScreen";
import { ConfessionScreen } from "./components/screens/ConfessionScreen";
import { MessageScreen } from "./components/screens/MessageScreen";
import { FailureScreen } from "./components/screens/FailureScreen";
import { Revelation } from "./components/screens/Revelation";

function randId(len: number, chars: string): string {
  let s = "";
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function renderScreen(step: Step, advance: () => void, restart: () => void) {
  switch (step.type) {
    case "boot":
      return <BootScreen step={step} onAdvance={advance} />;
    case "image-grid":
      return <ImageGrid step={step} onAdvance={advance} />;
    case "text-captcha":
      return <TextCaptcha step={step} onAdvance={advance} />;
    case "slider":
      return <SliderScreen step={step} onAdvance={advance} />;
    case "choice":
      return <ChoiceScreen step={step} onAdvance={advance} />;
    case "text-input":
      return <TextInputScreen step={step} onAdvance={advance} />;
    case "pulse":
      return <PulseScreen step={step} onAdvance={advance} />;
    case "audio":
      return <AudioScreen step={step} onAdvance={advance} />;
    case "confession":
      return <ConfessionScreen step={step} onAdvance={advance} />;
    case "message":
      return <MessageScreen step={step} onAdvance={advance} />;
    case "failure":
      return <FailureScreen step={step} onAdvance={advance} />;
    case "revelation":
      // for the finale, advancing == restarting the whole experience
      return <Revelation step={step} onAdvance={restart} />;
  }
}

/** background mood driven by stage + glitch level */
function backgroundFor(stage: number, glitch: number): string {
  if (stage >= 6) return "radial-gradient(circle at 50% 30%, #14121c 0%, #050507 70%)";
  if (glitch >= 4 || stage >= 5)
    return "linear-gradient(160deg, #1a1420 0%, #241a2b 100%)";
  if (stage >= 3) return "linear-gradient(160deg, #ececf2 0%, #e2dfe8 100%)";
  return "linear-gradient(160deg, #f6f7f9 0%, #eceff3 100%)";
}

function Engine() {
  const { glitchLevel, reset } = useExperience();
  const [index, setIndex] = useState(0);
  const idsRef = useRef({
    ray: randId(8, "0123456789abcdef"),
    session: randId(6, "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"),
  });

  const step = steps[index];

  const advance = () => setIndex((i) => Math.min(steps.length - 1, i + 1));
  const restart = () => {
    reset();
    idsRef.current = {
      ray: randId(8, "0123456789abcdef"),
      session: randId(6, "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"),
    };
    setIndex(0);
  };

  const isVoid = step.chrome === "void";
  const dark = isVoid || glitchLevel >= 4 || step.stage >= 5;

  const bg = useMemo(
    () => backgroundFor(step.stage, glitchLevel),
    [step.stage, glitchLevel]
  );

  const screen = renderScreen(step, advance, restart);

  return (
    <div
      className={`relative flex min-h-full items-center justify-center px-4 py-10 transition-colors duration-700 ${
        glitchLevel >= 3 ? "scanlines" : ""
      }`}
      style={{ background: bg }}
    >
      {/* progress ghost: total journey length, deliberately understated */}
      {!isVoid && (
        <div className="pointer-events-none fixed left-0 top-0 z-50 h-0.5 w-full bg-black/5">
          <div
            className="h-full bg-captcha-accent/60 transition-all duration-500"
            style={{ width: `${((index + 1) / steps.length) * 100}%` }}
          />
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={step.id}
          initial={{ opacity: 0, y: 14, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -14, scale: 0.99 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-[440px]"
        >
          {isVoid ? (
            <div className="w-full max-w-[440px]">{screen}</div>
          ) : (
            <WidgetChrome
              variant={step.chrome}
              rayId={idsRef.current.ray}
              sessionId={idsRef.current.session}
              progressLabel={step.progressLabel}
              glitchLevel={glitchLevel}
            >
              {screen}
            </WidgetChrome>
          )}
        </motion.div>
      </AnimatePresence>

      {/* subtle restart affordance available at all times (net-art escape hatch) */}
      {!isVoid && (
        <button
          type="button"
          onClick={restart}
          className={`fixed bottom-4 right-4 z-50 rounded-full border px-3 py-1.5 text-[11px] transition ${
            dark
              ? "border-white/20 text-white/40 hover:text-white/80"
              : "border-black/10 text-black/30 hover:text-black/60"
          }`}
        >
          restart
        </button>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ExperienceProvider>
      <Engine />
    </ExperienceProvider>
  );
}
